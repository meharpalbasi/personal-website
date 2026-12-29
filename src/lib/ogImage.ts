/** The page's share image. scripts/postbuild.mjs draws it from the page's own title and description. */
export const ogImage = (path: string) => `${process.env.NEXT_PUBLIC_URL}/og/${path}.png`;
