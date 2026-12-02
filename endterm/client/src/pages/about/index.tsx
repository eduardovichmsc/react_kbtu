import { Link } from "react-router";
import { LINKS } from "@/utils/paths";

export default function AboutPage() {
  return (
    <div className="py-16 max-w-3xl space-y-10">
      <div className="space-y-4">
        <h1 className="text-3xl sm:text-5xl font-medium tracking-tight">О проекте</h1>
        <p className="text-lg text-neutral-300 leading-relaxed">
          FrameRent — сервис аренды фото- и видеотехники для небольших продакшенов, фотографов и
          блогеров. Он решает типичную проблему: собрать под съёмку камеру, оптику, свет и звук,
          убедиться, что всё свободно на нужные даты, и понять итоговую цену с залогом.
        </p>
      </div>

      <Link
        to={LINKS.equipment}
        className="inline-flex h-12 items-center px-6 rounded-full bg-accent text-neutral-950 font-medium"
      >
        Перейти в каталог
      </Link>
    </div>
  );
}
