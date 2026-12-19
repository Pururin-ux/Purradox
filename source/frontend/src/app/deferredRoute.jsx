import { Component, Suspense, lazy, useState } from "react";
import { useLocation } from "react-router-dom";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { LoadingA, ShellA } from "@/variants/a/ShellA";

class RouteLoadBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError(error) { return { failed: true, chunkFailed: error?.name === "ChunkLoadError" }; }

  componentDidUpdate(previous) {
    if (this.state.failed && previous.pathname !== this.props.pathname) this.props.retry();
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return <ShellA><div className="study-trainer study-load">
      <Alert className="study-load-error" role="alert" data-testid="route-load-error">
        <AlertTitle role="heading" aria-level={1}>Страница не загрузилась</AlertTitle>
        <AlertDescription>Попробуй открыть её ещё раз.</AlertDescription>
        <Button type="button" className="study-next" onClick={() => this.props.retry(this.state.chunkFailed)}>Попробовать снова</Button>
      </Alert>
    </div></ShellA>;
  }
}

export function deferredRoute(importPage) {
  let readyPage;
  let pending;
  const load = () => pending ??= importPage().then(module => {
    readyPage = module.default;
    return module;
  }, error => {
    pending = undefined;
    throw error;
  });
  function Page(props) {
    const { pathname } = useLocation();
    const [attempt, setAttempt] = useState(() => ({ id: 0, Content: readyPage ?? lazy(load) }));
    const { id, Content } = attempt;
    const retry = (recoverNested = false) => {
      if (recoverNested && readyPage) {
        window.location.reload();
        return;
      }
      setAttempt(current => ({ id: current.id + 1, Content: readyPage ?? lazy(load) }));
    };
    // Create a new lazy entry on retry. React retains the failure on the old one.
    return <RouteLoadBoundary key={id} pathname={pathname} retry={retry}>
      <Suspense fallback={<ShellA loadingRoute><LoadingA /></ShellA>}>
        <Content {...props} />
      </Suspense>
    </RouteLoadBoundary>;
  }
  Page.load = load;
  return Page;
}
