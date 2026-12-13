import { Link, useRouteError } from "react-router-dom";
import { useTranslations } from "use-intl";

import { Frame, FramePanel } from "@kumix/ui/reui/frame";
import { Button } from "@kumix/ui/ui/button";
import { getApiToken } from "@/lib/api";

export function NotFound() {
  const t = useTranslations("Root");
  const hasToken = Boolean(getApiToken());

  return (
    <div className="bg-background flex min-h-screen items-center justify-center px-4">
      <Frame className="max-w-md text-center">
        <FramePanel className="p-8">
          <h1 className="text-foreground text-7xl font-bold">404</h1>
          <h2 className="text-foreground mt-4 text-xl font-semibold">{t("notFoundTitle")}</h2>
          <p className="text-muted-foreground mt-2 text-sm">{t("notFoundDescription")}</p>
          {hasToken ? (
            <Button className="mt-6" render={<Link to="/" />} nativeButton={false}>
              {t("goHome")}
            </Button>
          ) : null}
        </FramePanel>
      </Frame>
    </div>
  );
}

export function RouteError() {
  const error = useRouteError();
  if (import.meta.env.DEV) console.error(error);
  const t = useTranslations("Root");

  return (
    <div className="bg-background flex min-h-screen items-center justify-center px-4">
      <Frame className="max-w-md text-center">
        <FramePanel className="p-8">
          <h1 className="text-foreground text-xl font-semibold tracking-tight">
            {t("errorTitle")}
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">{t("errorDescription")}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button onClick={() => window.location.reload()}>{t("tryAgain")}</Button>
            <Button variant="outline" render={<Link to="/" />} nativeButton={false}>
              {t("goHome")}
            </Button>
          </div>
        </FramePanel>
      </Frame>
    </div>
  );
}
