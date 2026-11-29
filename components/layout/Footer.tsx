import Link from "next/link";
import { locale } from "next/root-params";
import { getDictionary } from "@/lib/dictionaries";

/** The underside of the instrument: serial plate with copyright and two links. */
export async function Footer() {
  const dict = await getDictionary();
  const current = await locale();
  const year = new Date().getFullYear();

  return (
    <footer className="px-3 pt-3 pb-24 sm:px-6 md:pb-6 lg:px-8">
      <div className="panel-glass mx-auto flex max-w-[90rem] flex-col gap-3 rounded-key! px-5 py-3 font-legend text-legend uppercase text-fg-3 sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {year} José Henrique · {dict.hero.unit} · {dict.footer.rights}
        </p>
        <div className="flex gap-6">
          <Link href={`/${current}/simple`} className="py-2 hover:text-fg">
            {dict.simple.key}
          </Link>
          <Link href={`/${current}/design-system`} className="py-2 hover:text-fg">
            {dict.footer.designSystem}
          </Link>
          <a href="#top" className="py-2 hover:text-fg">
            {dict.footer.backToTop}
          </a>
        </div>
      </div>
    </footer>
  );
}
