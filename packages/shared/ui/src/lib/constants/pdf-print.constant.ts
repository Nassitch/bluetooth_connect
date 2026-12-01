export const PDF_POINTS_PER_INCH: number = 72;

export const PDF_PRINT_RESOLUTION_DPI: number = 150;

export const PDF_PRINT_SCALE: number = PDF_PRINT_RESOLUTION_DPI / PDF_POINTS_PER_INCH;

export const PDF_PRINT_IMAGE_TYPE: string = 'image/png';

export const PDF_PRINT_CONTAINER_CLASS: string = 'hidden print:block';

export const PDF_PRINT_PAGE_CLASS: string = 'block w-full h-auto break-after-page';

export const PDF_PRINT_HIDDEN_CLASS: string = 'print:hidden';

export const PDF_PRINT_CANVAS_ERROR: string = 'Conversion de la page en image impossible';

export const PDF_PRINT_IMAGE_ERROR: string = 'Chargement de la page à imprimer impossible';
