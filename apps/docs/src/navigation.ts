import type { Component } from "solid-js";
import Overview from "./pages/Overview";
import Installation from "./pages/Installation";
import Colors from "./pages/Colors";
import Typography from "./pages/Typography";
import Radius from "./pages/Radius";
import Shadows from "./pages/Shadows";
import Spacing from "./pages/Spacing";
import Motion from "./pages/Motion";
import Focus from "./pages/Focus";
import Layers from "./pages/Layers";
import { primitiveNav, type PrimitiveId } from "./pages/Primitives";
import ComposerPage from "./pages/ComposerPage";
import ConversationPage from "./pages/ConversationPage";
import MessagePage from "./pages/MessagePage";
import { CodeBlockDemo } from "./components/code-block/CodeBlockDemo";
import { ToolCallDemo } from "./components/tool-call/ToolCallDemo";
import ReasoningDemoPage from "./components/reasoning/ReasoningDemoPage";
import { SnippetDemo } from "./components/snippet/SnippetDemo";
import { TerminalDemo } from "./components/terminal/TerminalDemo";
import { ContextMeterDemo } from "./components/context-meter/ContextMeterDemo";
import { QuestionPanelDemo } from "./components/question-panel/QuestionPanelDemo";

type DesignPageId = "overview" | "installation" | "colors" | "typography" | "radius" | "shadows" | "spacing" | "motion" | "focus" | "layers";
type PageId = DesignPageId | PrimitiveId | "composer" | "conversation" | "message" | "code-block" | "tool-call" | "reasoning" | "snippet" | "terminal" | "context-meter" | "question-panel";
type NavItem = { id: PageId; label: string; path: string; view: Component; code?: string };
type NavGroup = { group: string; preview?: boolean; items: NavItem[] };

export const nav: NavGroup[] = [
  {
    group: "Design system",
    items: [
      { id: "overview", label: "Overview", path: "/", view: Overview },
      { id: "installation", label: "Installation", path: "/installation", view: Installation },
      { id: "colors", label: "Colors", path: "/design/colors", view: Colors },
      { id: "typography", label: "Typography", path: "/design/typography", view: Typography },
      { id: "radius", label: "Radius", path: "/design/radius", view: Radius },
      { id: "shadows", label: "Shadows", path: "/design/shadows", view: Shadows },
      { id: "spacing", label: "Spacing", path: "/design/spacing", view: Spacing },
      { id: "motion", label: "Motion", path: "/design/motion", view: Motion },
      { id: "focus", label: "Focus", path: "/design/focus", view: Focus },
      { id: "layers", label: "Layers", path: "/design/layers", view: Layers },
    ],
  },
  ...primitiveNav.map((group) => ({
    ...group,
    items: group.items.map((item) => ({ ...item, path: `/components/${item.id}` })),
  })),
  {
    group: "Components",
    items: [
      { id: "composer", label: "Chat Composer", path: "/composer", view: ComposerPage },
      { id: "conversation", label: "Conversation", path: "/conversation", view: ConversationPage },
      { id: "message", label: "Message", path: "/message", view: MessagePage },
      { id: "code-block", label: "Code block", path: "/code-block", view: CodeBlockDemo },
      { id: "tool-call", label: "Tool call", path: "/tool-call", view: ToolCallDemo },
      { id: "reasoning", label: "Reasoning & steps", path: "/reasoning", view: ReasoningDemoPage },
      { id: "snippet", label: "Snippet", path: "/snippet", view: SnippetDemo },
      { id: "terminal", label: "Terminal", path: "/terminal", view: TerminalDemo },
      { id: "context-meter", label: "Context meter", path: "/context-meter", view: ContextMeterDemo },
      { id: "question-panel", label: "Question panel", path: "/question-panel", view: QuestionPanelDemo },
    ],
  },
];

export const allItems = nav.flatMap((group) => group.items);
