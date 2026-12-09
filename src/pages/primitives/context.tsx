import { createContext,
  createSignal,
  useContext,
  type ParentProps,
  type Setter } from "solid-js";
import { Toaster } from "../../components/ui";

export const regions = ["eu-west", "us-east", "ap-south"];

export interface PrimitivesState {
  email: () => string;
  setEmail: Setter<string>;
  digest: () => boolean;
  setDigest: Setter<boolean>;
  live: () => boolean;
  setLive: Setter<boolean>;
  saved: () => boolean;
  status: () => string;
  setStatus: Setter<string>;
  confirmDelete: () => boolean;
  setConfirmDelete: Setter<boolean>;
  detailsOpen: () => boolean;
  setDetailsOpen: Setter<boolean>;
  note: () => string;
  setNote: Setter<string>;
  region: () => string;
  setRegion: Setter<string>;
  invite: () => string;
  setInvite: Setter<string>;
  view: () => string;
  setView: Setter<string>;
  pressed: () => boolean;
  setPressed: Setter<boolean>;
  uploaded: () => number;
  setUploaded: Setter<number>;
  dialogOpen: () => boolean;
  setDialogOpen: Setter<boolean>;
  page: () => number;
  setPage: Setter<number>;
  threshold: () => number;
  setThreshold: Setter<number>;
  replicas: () => number;
  setReplicas: Setter<number>;
  tags: () => string[];
  setTags: Setter<string[]>;
  columns: () => string[];
  setColumns: Setter<string[]>;
  showNotice: () => boolean;
  setShowNotice: Setter<boolean>;
  emailError: () => string | undefined;
  summary: () => string;
  save: () => void;
  reset: () => void;
}

function createPrimitivesState(): PrimitivesState {
  const [email, setEmail] = createSignal("");
  const [digest, setDigest] = createSignal(true);
  const [live, setLive] = createSignal(false);
  const [saved, setSaved] = createSignal(false);
  const [status, setStatus] = createSignal("No action yet.");
  const [confirmDelete, setConfirmDelete] = createSignal(false);
  const [detailsOpen, setDetailsOpen] = createSignal(false);
  const [note, setNote] = createSignal("");
  const [region, setRegion] = createSignal(regions[0]);
  const [invite, setInvite] = createSignal("admins");
  const [view, setView] = createSignal("list");
  const [pressed, setPressed] = createSignal(false);
  const [uploaded, setUploaded] = createSignal(40);
  const [dialogOpen, setDialogOpen] = createSignal(false);
  const [page, setPage] = createSignal(4);
  const [threshold, setThreshold] = createSignal(65);
  const [replicas, setReplicas] = createSignal(2);
  const [tags, setTags] = createSignal(["billing", "urgent"]);
  const [columns, setColumns] = createSignal<string[]>(["density"]);
  const [showNotice, setShowNotice] = createSignal(true);

  const emailError = () => (email() && !email().includes("@") ? "Enter an address with an @" : undefined);
  const summary = () =>
    `digest ${digest() ? "on" : "off"}, live ${live() ? "on" : "off"}, alerts to ${email() || "no address"}`;

  const save = () => {
    setSaved(true);
    setStatus(`Saved: ${summary()}.`);
    window.setTimeout(() => setSaved(false), 1400);
  };

  const reset = () => {
    setEmail("");
    setDigest(true);
    setLive(false);
    setConfirmDelete(false);
    setStatus("Reverted to the default settings.");
  };

  return {
    email,
    setEmail,
    digest,
    setDigest,
    live,
    setLive,
    saved,
    status,
    setStatus,
    confirmDelete,
    setConfirmDelete,
    detailsOpen,
    setDetailsOpen,
    note,
    setNote,
    region,
    setRegion,
    invite,
    setInvite,
    view,
    setView,
    pressed,
    setPressed,
    uploaded,
    setUploaded,
    dialogOpen,
    setDialogOpen,
    page,
    setPage,
    threshold,
    setThreshold,
    replicas,
    setReplicas,
    tags,
    setTags,
    columns,
    setColumns,
    showNotice,
    setShowNotice,
    emailError,
    summary,
    save,
    reset,
  };
}

const PrimitivesContext = createContext<PrimitivesState>();

export function PrimitivesProvider(props: ParentProps) {
  const state = createPrimitivesState();
  return (
    <PrimitivesContext value={state}>
      {props.children}
      <Toaster />
    </PrimitivesContext>
  );
}

export function usePrimitives(): PrimitivesState {
  const state = useContext(PrimitivesContext);
  if (!state) throw new Error("usePrimitives must be used inside PrimitivesProvider");
  return state;
}
