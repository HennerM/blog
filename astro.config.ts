import { defineConfig } from "astro/config";
import fs from "fs";
import { unified } from "@astrojs/markdown-remark";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import rehypeExternalLinks from "rehype-external-links";
import rehypeUnwrapImages from "rehype-unwrap-images";
import { remarkReadingTime } from "./src/utils/remark-reading-time";
import icon from "astro-icon";
import expressiveCode from "astro-expressive-code";
import { expressiveCodeOptions } from "./src/site.config";

// https://astro.build/config
export default defineConfig({
	site: "https://h11r.at/",
	markdown: {
		// Astro 7 defaults to the Sätteri processor; `unified()` keeps the
		// remark/rehype pipeline (and thus these plugins) in place.
		processor: unified({
			remarkPlugins: [remarkReadingTime],
			rehypePlugins: [
				rehypeUnwrapImages,
				[
					rehypeExternalLinks,
					{
						target: "_blank",
						rel: ["nofollow, noopener, noreferrer"],
					},
				],
			],
			remarkRehype: {
				footnoteLabelProperties: {
					className: [""],
				},
			},
		}),
	},
	integrations: [expressiveCode(expressiveCodeOptions), icon(), sitemap(), mdx()],
	// https://docs.astro.build/en/guides/prefetch/
	prefetch: true,
	vite: {
		plugins: [rawFonts([".ttf", ".woff"])],
		optimizeDeps: {
			exclude: ["@resvg/resvg-js"],
		},
	},
});

function rawFonts(ext: Array<string>) {
	return {
		name: "vite-plugin-raw-fonts",
		// eslint-disable-next-line @typescript-eslint/ban-ts-comment
		// @ts-ignore:next-line
		transform(_, id) {
			if (ext.some((e) => id.endsWith(e))) {
				const buffer = fs.readFileSync(id);
				return {
					code: `export default ${JSON.stringify(buffer)}`,
					map: null,
				};
			}
		},
	};
}
