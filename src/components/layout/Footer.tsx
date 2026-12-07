const APP_CONFIG = { name: "ESTOKI", version: "1.0.0", company: "ESTOKI" };

export function Footer() {
  return (
    <footer className="border-t px-6 py-4 text-center text-sm text-muted-foreground">
      <p>
        &copy; {new Date().getFullYear()} {APP_CONFIG.company} - {APP_CONFIG.name} v
        {APP_CONFIG.version}
      </p>
    </footer>
  );
}
