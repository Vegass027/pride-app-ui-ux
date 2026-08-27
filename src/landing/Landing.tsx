import { useCallback, useState } from "react";
import { useLandingTheme } from "./lib/useLandingTheme";
import { Nav } from "./components/Nav";
import { Hero } from "./sections/Hero";
import { Numbers } from "./sections/Numbers";
import { Tension } from "./sections/Tension";
import { Mechanic } from "./sections/Mechanic";
import { TwoActs } from "./sections/TwoActs";
import { Money } from "./sections/Money";
import { Record } from "./sections/Record";
import { Character } from "./sections/Character";
import { Clubs } from "./sections/Clubs";
import { Price } from "./sections/Price";
import { Faq } from "./sections/Faq";
import { NotForYou } from "./sections/NotForYou";
import { Close } from "./sections/Close";
import { Footer } from "./sections/Footer";

/**
 * The landing, read top to bottom as one argument:
 *
 *  1. claim and the instrument that backs it            Hero
 *  2. the scale of the thing                            Numbers
 *  3. why the visitor's previous attempts failed        Tension
 *  4. the loop, four events                             Mechanic
 *  5. the turn: a miss is free until someone acts       TwoActs
 *  6. where the money actually goes                     Money
 *  7. the consequence you can look at                   Record
 *  8. the second axis, so the product is not only money Character
 *  9. choose what you are committing to                 Clubs
 * 10. what that costs, computed from the choice         Price
 * 11. objections, answered                              Faq
 * 12. who should leave                                  NotForYou
 * 13. the action and what follows it                    Close
 *
 * The basket is the only state shared across sections: the catalogue selects and
 * the price section reads, because in this product the choice of clubs *is* the
 * price.
 */
export default function Landing() {
  const { theme, toggle } = useLandingTheme();

  /* Selection order matters: subscription price depends on position in the basket. */
  const [basket, setBasket] = useState<string[]>(["plank"]);

  const toggleClub = useCallback((id: string) => {
    setBasket((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }, []);

  return (
    <div className="min-h-[100dvh] bg-field">
      <Nav theme={theme} onToggleTheme={toggle} />

      <main>
        <Hero />
        <Numbers />
        <Tension />
        <Mechanic />
        <TwoActs />
        <Money />
        <Record />
        <Character />
        <Clubs basket={basket} onToggle={toggleClub} />
        <Price basket={basket} />
        <Faq />
        <NotForYou />
        <Close />
      </main>

      <Footer />
    </div>
  );
}
