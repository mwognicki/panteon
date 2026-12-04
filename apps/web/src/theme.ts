import { createSystem, defaultConfig, defineConfig, defineRecipe } from "@chakra-ui/react";

export const system = createSystem(
  defaultConfig,
  defineConfig({
    globalCss: {
      body: { bg: "app.canvas", color: "app.ink" },
      html: { colorScheme: "light" },
    },
    theme: {
      layerStyles: {
        contentCard: {
          value: {
            bg: "app.surface",
            borderWidth: "1px",
            borderColor: "app.border",
            borderRadius: "2xl",
            p: { base: "app.contentCardInsetCompact", md: "app.contentCardInset" },
          },
        },
        accountSave: {
          value: {
            bg: { md: "transparent" },
            borderWidth: { md: "0" },
            boxSize: { md: "4" },
            color: { md: "app.subtle" },
            flexShrink: "0",
            minW: { md: "0" },
            p: { md: "0" },
            _icon: { boxSize: "4" },
            _disabled: { opacity: { md: "0.25" } },
            _hover: { bg: { md: "transparent" }, color: { md: "app.accent" } },
            _active: { bg: { md: "transparent" } },
          },
        },
        sidebarControl: {
          value: {
            h: "app.sidebarIconSlot",
            borderWidth: "0",
            p: "0",
            gap: "0",
            alignItems: "center",
            justifyContent: "flex-start",
            fontWeight: "normal",
          },
        },
        footerIcon: {
          value: {
            bg: "transparent",
            color: "app.subtle",
            borderRadius: "xl",
            _hover: { bg: "transparent", color: "app.accent" },
            _active: { bg: "transparent" },
          },
        },
      },
      recipes: {
        link: defineRecipe({
          base: { _hover: { color: "app.muted" } },
          variants: {
            variant: {
              underline: {
                color: "app.subtle",
                textDecoration: "underline",
                textDecorationStyle: "dashed",
                textDecorationColor: "app.linkUnderline",
                textUnderlineOffset: "3px",
              },
            },
          },
          defaultVariants: { variant: "underline" },
        }),
        input: defineRecipe({
          base: { bg: "app.surface", borderRadius: "lg", boxShadow: "inputInset" },
          variants: {
            size: { lg: { textStyle: "sm", "--input-height": "sizes.app.formInput" } },
            variant: {
              // Overlap the outline and border so focus remains one pixel wide.
              outline: { _focusVisible: { outlineWidth: "1px", outlineOffset: "-1px" } },
              subtle: { _focusVisible: { outlineWidth: "1px", outlineOffset: "-1px" } },
            },
          },
        }),
      },
      semanticTokens: {
        colors: {
          app: {
            canvas: { value: "#fafafa" },
            surface: { value: "#ffffff" },
            ink: { value: "#2d253b" },
            muted: { value: "#726a7e" },
            subtle: { value: "#78747d" },
            linkUnderline: { value: "#c8c6cc" },
            border: { value: "#e6e6e8" },
            accent: { value: "#60427e" },
            accentHighlight: { value: "#70558a" },
            accentDeep: { value: "#53376f" },
            tint: { value: "#f2ecfa" },
            sidebar: {
              ink: { value: "{colors.gray.800}" },
              muted: { value: "{colors.gray.600}" },
              control: { value: "{colors.gray.400}" },
              selected: { value: "{colors.gray.100}" },
              hover: { value: "{colors.gray.50}" },
            },
          },
          purple: {
            solid: { value: "{colors.app.accent}" },
            fg: { value: "{colors.app.accent}" },
            focusRing: { value: "#9475b2" },
          },
        },
      },
      tokens: {
        fontWeights: {
          // Keep inherited component styles within the app's three-weight palette.
          thin: { value: "{fontWeights.normal}" },
          extralight: { value: "{fontWeights.normal}" },
          light: { value: "{fontWeights.normal}" },
          medium: { value: "{fontWeights.normal}" },
          semibold: { value: "{fontWeights.normal}" },
          black: { value: "{fontWeights.extrabold}" },
        },
        sizes: {
          app: {
            formInput: { value: "{sizes.11}" },
            sidebar: { value: "16rem" },
            sidebarRail: {
              value: "calc({sizes.app.sidebarIconSlot} + 2 * {spacing.app.inlineGap})",
            },
            sidebarIconSlot: {
              value: "44px",
            },
          },
        },
        spacing: {
          app: {
            headingGap: { value: "{spacing.2}" },
            contentGap: { value: "{spacing.4}" },
            helperGap: { value: "calc({spacing.app.contentGap} / 2)" },
            controlGap: { value: "{spacing.5}" },
            itemGap: { value: "{spacing.4}" },
            inlineGap: { value: "{spacing.3}" },
            compactGap: { value: "{spacing.1}" },
            sectionGap: { value: "{spacing.8}" },
            cardGap: { value: "calc({spacing.app.sectionGap} * 2 / 3)" },
            contentCardInsetCompact: { value: "20px" },
            contentCardInset: { value: "26px" },
            cardInset: { value: "{spacing.9}" },
            cardInsetCompact: { value: "{spacing.6}" },
            cardTopInset: { value: "{spacing.11}" },
            cardTopInsetCompact: { value: "{spacing.8}" },
            pageGutter: { value: "{spacing.5}" },
            pageBlock: { value: "{spacing.12}" },
            pageBlockCompact: { value: "{spacing.8}" },
            pageContent: { value: "{spacing.6}" },
            pageContentWide: { value: "{spacing.8}" },
            pageInline: { value: "{spacing.6}" },
            pageInlineWide: { value: "{spacing.10}" },
            popoverInset: { value: "{spacing.5}" },
          },
        },
        shadows: {
          inputInset: { value: "inset 0 2px 6px rgba(0, 0, 0, 0.05)" },
          surface: { value: "0 12px 40px -16px rgba(30, 30, 35, 0.14)" },
        },
        fonts: {
          body: { value: '"Google Sans", system-ui, sans-serif' },
          heading: { value: '"Google Sans", system-ui, sans-serif' },
        },
      },
    },
  }),
);
