import BharatNavigators from '@/components/bharat-navigators';
import { LotusIcon } from '@/components/icons';

export default function Home() {
  return (
    <div
      className="flex min-h-screen w-full flex-col bg-background"
      suppressHydrationWarning
    >
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
        <div className="flex items-center gap-2">
          <LotusIcon className="h-8 w-8 text-primary" />
          <h1 className="font-headline text-2xl font-bold tracking-tight text-foreground">
            Bharat Navigators
          </h1>
        </div>
      </header>
      <main className="flex-1">
        <BharatNavigators />
      </main>
      <footer className="border-t py-6 text-center text-sm text-muted-foreground">
        <p>Your smart tourism assistant for exploring India.</p>
      </footer>
    </div>
  );
}
