import { useMemo } from "react";

import { formatCrewLine } from "@/arr-client";
import { MediaQuickPanel } from "@/components/MediaQuickPanel";
import { buildMediaQuickViewModel } from "@/features/media-quick/build-media-quick-view-model";
import type {
  MediaQuickAddActions,
  MediaQuickSelection,
  PrimaryDestination,
} from "@/features/media-quick/types";
import { useMovieCast } from "@/features/movies/use-movies";
import { useSeriesCast } from "@/features/series/use-series";
import { Sheet } from "@/ui/Sheet";

type MediaQuickSheetProps = {
  readonly selection: MediaQuickSelection | undefined;
  readonly onDismiss: () => void;
  readonly onOpenPrimary: (destination: PrimaryDestination) => void;
  readonly addActions?: MediaQuickAddActions;
};

/**
 * Media quick-look sheet.
 *
 * Presentation is delegated to the shared `Sheet` primitive (dark surface,
 * hairline border, grab handle, scrim-tap + drag-down dismissal, safe-area
 * spacer, reduce-motion aware slide). The props contract is unchanged:
 * pages keep spreading `quick.sheetProps` from `useMediaQuickController`.
 *
 * The cast/crew lookup stays here (read-only feature hooks): when credits
 * arrive, the view model picks up cast/crew lines; while a lookup is still
 * in flight for a movie/series with no credits yet, the panel shows a soft
 * skeleton placeholder instead of leaving the people line absent — first
 * paint is never blocked.
 */
export const MediaQuickSheet = ({
  selection,
  onDismiss,
  onOpenPrimary,
  addActions,
}: MediaQuickSheetProps) => {
  const movieId =
    selection?.kind === "movie" && selection.movieId !== undefined
      ? selection.movieId
      : 0;
  const seriesId =
    selection?.kind === "series" && selection.seriesId !== undefined
      ? selection.seriesId
      : 0;
  const movieCastQuery = useMovieCast(movieId);
  const seriesCastQuery = useSeriesCast(seriesId);

  const viewModel = useMemo(() => {
    if (!selection) return undefined;
    const credits =
      selection.kind === "movie"
        ? movieCastQuery.data
        : selection.kind === "series"
          ? seriesCastQuery.data
          : undefined;
    const fetchedNames = credits?.cast.map((member) => member.name);
    const castNames =
      selection.castNames && selection.castNames.length > 0
        ? selection.castNames
        : fetchedNames;
    const crewLine =
      selection.crewLine ??
      (credits?.crew.length ? formatCrewLine(credits.crew) : undefined);
    return buildMediaQuickViewModel({
      ...selection,
      castNames,
      crewLine,
    });
  }, [movieCastQuery.data, selection, seriesCastQuery.data]);

  // A cast/crew lookup is "pending" only while it is actually fetching and
  // has no data yet. Disabled or errored queries never show the skeleton.
  const castLoading =
    movieId > 0 &&
    movieCastQuery.isFetching &&
    movieCastQuery.data === undefined
      ? true
      : seriesId > 0 &&
        seriesCastQuery.isFetching &&
        seriesCastQuery.data === undefined;

  return (
    <Sheet onRequestDismiss={onDismiss} visible={selection !== undefined}>
      {viewModel ? (
        <MediaQuickPanel
          addActions={addActions}
          castLoading={castLoading}
          onOpenPrimary={onOpenPrimary}
          viewModel={viewModel}
        />
      ) : null}
    </Sheet>
  );
};