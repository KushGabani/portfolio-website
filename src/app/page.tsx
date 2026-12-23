import Hero from "@/components/legion/hero";
import Creed from "@/components/legion/creed";
import Worklayer from "@/components/legion/worklayer";
import Keyflow from "@/components/legion/keyflow";
import Alter from "@/components/legion/alter";
import Projects from "@/components/legion/projects";
import Earlier from "@/components/legion/earlier";
import Footer from "@/components/legion/footer";
import Stage from "@/components/legion/stage";

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <Creed />
        <Worklayer />
        <Keyflow />
        <Alter />
        <Projects />
        <Earlier />
      </main>
      <Footer />
      <Stage />
    </>
  );
}
