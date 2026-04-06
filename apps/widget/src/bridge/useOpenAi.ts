import { useEffect, useState } from "react";

type OpenAiBridge = {
  toolOutput?: unknown;
  toolResponseMetadata?: unknown;
  callTool?: (name: string, args: unknown) => Promise<unknown>;
  setWidgetState?: (state: unknown) => void;
};

declare global {
  interface Window {
    openai?: OpenAiBridge;
  }
}

export function readToolOutput<T>() {
  return (window.openai?.toolOutput ?? null) as T | null;
}

export function useOpenAi<T>() {
  const [toolOutput, setToolOutput] = useState<T | null>(() => readToolOutput<T>());

  useEffect(() => {
    setToolOutput(readToolOutput<T>());
  }, []);

  return {
    callTool: window.openai?.callTool,
    setWidgetState: window.openai?.setWidgetState,
    toolOutput,
    toolResponseMetadata: window.openai?.toolResponseMetadata,
  };
}
