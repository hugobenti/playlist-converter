import { home } from "@/content/home";

import { homeScreen } from "./HomeScreen.style";
import type { IHomeScreenProps } from "./HomeScreen.type";

export function HomeScreen({ children }: IHomeScreenProps) {
  return (
    <main className={homeScreen.base}>
      <header className={homeScreen.header}>
        <h1 className={homeScreen.title}>{home.h1}</h1>
        <p className={homeScreen.lead}>{home.lead}</p>
      </header>
      {children}
    </main>
  );
}
