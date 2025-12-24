import Link from "next/link";

export function Footer() {
  return (
    <footer className="w-full py-6 mt-auto border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex items-center justify-center mx-auto text-sm text-muted-foreground">
        <p>
          Desarrollado por{" "}
          <Link
            href="https://carlos-spagnolo.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium underline underline-offset-4 hover:text-primary transition-colors"
          >
            Carlos Andrés Spagnolo
          </Link>
        </p>
      </div>
    </footer>
  );
}
