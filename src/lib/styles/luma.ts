// 移植自舊版 lib/styles/luma.ts（Luma 設計語言的共用 class 字串，民眾端登入頁與後台共用）
export const lumaPageShell = "min-h-screen bg-background";

export const lumaPageContainer = "mx-auto w-full max-w-7xl space-y-6";

export const lumaCard =
  "bg-card rounded-4xl p-6 shadow-sm ring-1 ring-foreground/5";

export const lumaCardHover =
  "transition hover:shadow-xl hover:ring-primary/20 hover:-translate-y-1";

export const lumaCardInner =
  "bg-card rounded-2xl p-5 ring-1 ring-foreground/5";

export const lumaTableShell =
  "rounded-3xl bg-card shadow-sm ring-1 ring-foreground/5 overflow-hidden";

export const lumaTableHeader =
  "bg-muted/40 [&_th]:text-muted-foreground [&_th]:font-medium";

export const lumaTableRowHover = "hover:bg-muted/30 transition";

export const lumaSectionTitle =
  "flex items-center gap-2.5 text-2xl font-semibold tracking-tight text-foreground before:size-2 before:shrink-0 before:rounded-full before:bg-primary before:content-['']";

export const lumaSectionDesc = "text-sm text-muted-foreground";

export const lumaTabsList = "bg-muted/50 rounded-full p-1";

export const lumaTabsTrigger =
  "data-[state=active]:bg-background data-[state=active]:shadow-sm data-[state=active]:rounded-full";

export const lumaDialogFooter = "gap-2 sm:gap-3 sm:justify-end";

export const lumaSelectableItem =
  "rounded-2xl ring-1 ring-foreground/5 p-4 hover:ring-primary/20 transition";
