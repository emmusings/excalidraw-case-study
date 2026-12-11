import clsx from "clsx";
import { useLayoutEffect, useState } from "react";

import { useStylesPanelMode } from "@excalidraw/excalidraw/components/App";
import DropdownMenu from "@excalidraw/excalidraw/components/dropdownMenu/DropdownMenu";
import { IconButton } from "@excalidraw/excalidraw/components/IconButton";
import { DotsIcon, createIcon } from "@excalidraw/excalidraw/components/icons";
import { Island } from "@excalidraw/excalidraw/components/Island";
import { PenModeButton } from "@excalidraw/excalidraw/components/PenModeButton";
import Stack from "@excalidraw/excalidraw/components/Stack";
import {
  ArrowToolButton,
  DiamondToolButton,
  EllipseToolButton,
  EraserToolButton,
  FreedrawToolButton,
  FreedrawToolPopover,
  HandToolButton,
  ImageToolButton,
  LassoToolButton,
  LineToolButton,
  RectangleToolButton,
  SelectionToolButton,
  SelectionToolPopover,
  TextToolButton,
} from "@excalidraw/excalidraw/components/Tools";
import { t } from "@excalidraw/excalidraw/i18n";

import type { ToolbarMeta, ToolbarProps } from "../types";

export const meta: ToolbarMeta = {
  name: "Repeat Draw",
  idea: "Keep drawing with the same tool and find Image next to Text.",
};

const repeatableTools = new Set<ToolbarProps["activeTool"]>([
  "rectangle",
  "diamond",
  "ellipse",
  "arrow",
  "line",
  "text",
  "stickynote",
  "frame",
]);

const pinnedNoteIcon = createIcon(
  <>
    <path d="M4.5 2.5h15a2 2 0 0 1 2 2v11l-6 6h-11a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2Z" />
    <path d="M15.5 21.5v-4a2 2 0 0 1 2-2h4" />
    <path d="M8.5 6.5h7M10 6.5v3.75L8 12.5h8l-2-2.25V6.5M12 12.5V17" />
  </>,
  {
    width: 24,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  },
);

export default function RepeatDrawToolbar({
  app,
  appState,
  tools,
  renderHint,
}: ToolbarProps) {
  const [moreOpen, setMoreOpen] = useState(false);
  const compact = useStylesPanelMode() === "compact";
  const { activeTool } = appState;
  const hostControlsTool = app.props.activeTool != null;
  const toolProps = { app, activeTool };
  const stickyNote = tools.find(({ type }) => type === "stickynote");
  const showLasso = !compact && appState.preferredSelectionTool.type !== "lasso";
  const moreTools = tools.filter(
    ({ group, type }) =>
      group === "more" && type !== "image" && (type !== "lasso" || showLasso),
  );
  const activeExtraTool = moreTools.find(
    ({ type, active }) =>
      active &&
      !(compact && type === "autoshape") &&
      !(type === "laser" && app.props.isCollaborating),
  );

  useLayoutEffect(() => {
    if (hostControlsTool) {
      return;
    }
    const originalLock = app.state.activeTool.locked;
    return () => {
      app.setAppState(({ activeTool }) =>
        activeTool.locked === originalLock
          ? null
          : { activeTool: { ...activeTool, locked: originalLock } },
      );
    };
  }, [app, hostControlsTool]);

  useLayoutEffect(() => {
    if (hostControlsTool) {
      return;
    }
    // Use the editor's existing repeat behavior, leaving one-shot tools
    // (such as Web Embed, which opens a link editor) unchanged.
    app.setAppState(({ activeTool }) => {
      const locked = repeatableTools.has(activeTool.type);
      return activeTool.locked === locked
        ? null
        : { activeTool: { ...activeTool, locked } };
    });
  }, [app, activeTool.type, activeTool.locked, hostControlsTool]);

  return (
    <Island
      padding={1}
      className={clsx("App-toolbar", {
        "App-toolbar--compact": compact,
        "zen-mode": appState.zenModeEnabled,
      })}
      data-viewport-ui="top"
    >
      {renderHint()}
      <h2
        className="visually-hidden"
        id={`${app.excalidrawContainerValue.id}-shapes-title`}
      >
        {t("headings.shapes")}
      </h2>
      <Stack.Row gap={compact ? 0.5 : 1}>
        {!compact && (
          <PenModeButton
            checked={appState.penMode}
            onChange={() => app.togglePenMode(null)}
            title={t("toolBar.penMode")}
            penDetected={appState.penDetected}
          />
        )}
        <HandToolButton {...toolProps} hideKeyBinding />
        {compact ? (
          <SelectionToolPopover {...toolProps} setAppState={app.setAppState} />
        ) : appState.preferredSelectionTool.type === "lasso" ? (
          <LassoToolButton {...toolProps} />
        ) : (
          <SelectionToolButton {...toolProps} />
        )}
        <div
          className="App-toolbar__divider"
          role="separator"
          aria-orientation="vertical"
        />
        <RectangleToolButton {...toolProps} />
        <DiamondToolButton {...toolProps} />
        <EllipseToolButton {...toolProps} />
        <ArrowToolButton {...toolProps} />
        <LineToolButton {...toolProps} />
        {compact ? (
          <FreedrawToolPopover {...toolProps} />
        ) : (
          <FreedrawToolButton {...toolProps} />
        )}
        <TextToolButton {...toolProps} />
        {app.props.UIOptions.tools?.image !== false && (
          <ImageToolButton {...toolProps} />
        )}
        {stickyNote && (
          <IconButton
            type="toggle"
            icon={pinnedNoteIcon}
            checked={stickyNote.active}
            disabled={stickyNote.disabled}
            title={[stickyNote.label, stickyNote.shortcut]
              .filter(Boolean)
              .join(" · ")}
            keyBindingLabel={stickyNote.keyHint}
            aria-label={stickyNote.label}
            aria-keyshortcuts={stickyNote.shortcut ?? undefined}
            data-testid="toolbar-stickynote"
            onPointerDown={({ nativeEvent }) =>
              app.toolDrag.handleButtonPointerDown("stickynote", nativeEvent)
            }
            onSelect={({ pointerType }) => {
              if (!app.state.penDetected && pointerType === "pen") {
                app.togglePenMode(true);
              }
              stickyNote.select();
            }}
          />
        )}
        <EraserToolButton {...toolProps} />
        <div
          className="App-toolbar__divider"
          style={{ marginLeft: "0.25rem" }}
        />
        <DropdownMenu open={moreOpen}>
          <DropdownMenu.Trigger
            className={clsx("App-toolbar__extra-tools-trigger", {
              "App-toolbar__extra-tools-trigger--selected": activeExtraTool,
            })}
            onToggle={() => {
              setMoreOpen((open) => !open);
              app.setAppState({ openMenu: null, openPopup: null });
            }}
            title={t("toolBar.extraTools")}
          >
            {activeExtraTool?.icon ?? DotsIcon}
          </DropdownMenu.Trigger>
          <DropdownMenu.Content
            onClickOutside={() => setMoreOpen(false)}
            onSelect={() => setMoreOpen(false)}
            className="App-toolbar__extra-tools-dropdown"
          >
            {moreTools.map((tool) => (
              <DropdownMenu.Item
                key={tool.type}
                onSelect={tool.select}
                icon={<>{tool.icon}</>}
                shortcut={tool.shortcut ?? undefined}
                data-testid={`toolbar-${tool.type}`}
                selected={tool.active}
                disabled={tool.disabled}
              >
                {tool.label}
              </DropdownMenu.Item>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu>
      </Stack.Row>
    </Island>
  );
}
