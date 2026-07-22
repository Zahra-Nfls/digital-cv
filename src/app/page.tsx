

'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import HomeFooter from './HomeFooter';

import logo from '../../public/images/logo.png';

import en from '../../public/locales/en/common.json';
import ar from '../../public/locales/ar/common.json';
import es from '../../public/locales/es/common.json';
import fr from '../../public/locales/fr/common.json';
import it from '../../public/locales/it/common.json';
import nl from '../../public/locales/nl/common.json';

interface SkillItem {
  name: string;
  url: string;
}

interface EducationEntry {
  degree: string;
  institution?: string;
  details?: string[];
  description?: string;
}

interface TrainingEntry {
  role: string;
  organization?: string;
  description?: string;
}

interface ProjectItem {
  name: string;
  github?: string;
  demo?: string;
}
interface WorkEntry {
  period?: string;
  role: string;
  organization?: string;
  responsibilities?: string[];
  projects?: ProjectItem[];
  description?: string;
}

type WorkExperienceJson = {
  title: string;
  list?: WorkEntry[];
} & Record<
  string,
  string | WorkEntry | WorkEntry[] | undefined
>;

interface CommonJson {
  buttons?: {
    more?: string;
    details?: string;
    close?: string;
    projects?: string;
  };

  aboutMe: {
    title: string;
    description: string;
  };

  technicalSkills: {
    title: string;

    frontEnd: {
      title: string;
      skills: SkillItem[];
    };

    backEnd: {
      title: string;
      skills: SkillItem[];
    };

    currentlyLearning: {
      title: string;
      skills: SkillItem[];
    };
  };

  languages: {
    title: string;

    proficient: {
      title: string;
      list: string[];
    };

    currentlyLearning: {
      title: string;
      list: string[];
    };
  };

  softSkills: {
    title: string;
    list: string[];
  };

  hobbies: {
    title: string;
    list: string[];
  };

  professionalTrainings: {
    title: string;
    [year: string]: TrainingEntry | string;
  };

  education: {
    title: string;
    [year: string]: EducationEntry | string;
  };

  workExperience: WorkExperienceJson;
}

const LANGUAGES = {
  en: {
    label: 'English',
    dir: 'ltr',
    json: en as CommonJson,
  },

  ar: {
    label: 'العربية',
    dir: 'rtl',
    json: ar as CommonJson,
  },

  es: {
    label: 'Español',
    dir: 'ltr',
    json: es as CommonJson,
  },

  fr: {
    label: 'Français',
    dir: 'ltr',
    json: fr as CommonJson,
  },

  it: {
    label: 'Italiano',
    dir: 'ltr',
    json: it as CommonJson,
  },

  nl: {
    label: 'Nederlands',
    dir: 'ltr',
    json: nl as CommonJson,
  },
} as const;

type LanguageKey = keyof typeof LANGUAGES;

export default function Home() {
  const [language, setLanguage] =
    useState<LanguageKey>('en');

  const [selectedWork, setSelectedWork] =
    useState<WorkEntry | null>(null);

  const [workModalOpen, setWorkModalOpen] =
    useState(false);

  const [workPage, setWorkPage] = useState(0);

  const [selectedEdu, setSelectedEdu] =
    useState<EducationEntry | null>(null);

  const [eduModalOpen, setEduModalOpen] =
    useState(false);

  const [educationPage, setEducationPage] =
    useState(0);

  const currentLang = LANGUAGES[language];

  const entriesPerPage = 2;

  const t = <T,>(path: string): T | undefined => {
    const result = path
      .split('.')
      .reduce<unknown>((object, key) => {
        if (
          typeof object === 'object' &&
          object !== null &&
          key in object
        ) {
          return (
            object as Record<string, unknown>
          )[key];
        }

        return undefined;
      }, currentLang.json);

    return result as T | undefined;
  };

  const moreLabel =
    t<string>('buttons.more') ?? 'More';

  const detailsLabel =
    t<string>('buttons.details') ?? 'Details';

  const closeLabel =
    t<string>('buttons.close') ?? 'Close';

  const projectsLabel =
    t<string>('buttons.projects') ?? 'Projects';

  const workExperience =
    currentLang.json.workExperience;

  const workEntries: WorkEntry[] =
    Array.isArray(workExperience.list)
      ? workExperience.list
      : Object.entries(workExperience)
          .filter(
            ([key, value]) =>
              key !== 'title' &&
              key !== 'list' &&
              typeof value === 'object' &&
              value !== null &&
              !Array.isArray(value),
          )
          .map(([, value]) => value as WorkEntry);

  const workPageCount = Math.max(
    1,
    Math.ceil(
      workEntries.length / entriesPerPage,
    ),
  );

  const visibleWorkEntries = workEntries.slice(
    workPage * entriesPerPage,
    workPage * entriesPerPage + entriesPerPage,
  );

  const educationEntries = Object.entries(
    currentLang.json.education,
  ).filter(([key]) => key !== 'title');

  const educationPageCount = Math.max(
    1,
    Math.ceil(
      educationEntries.length / entriesPerPage,
    ),
  );

  const visibleEducationEntries =
    educationEntries.slice(
      educationPage * entriesPerPage,
      educationPage * entriesPerPage +
        entriesPerPage,
    );

  const professionalTrainingEntries =
    Object.entries(
      currentLang.json.professionalTrainings,
    ).filter(([key]) => key !== 'title');

  useEffect(() => {
    document.documentElement.dir =
      currentLang.dir;

    document.documentElement.lang = language;
  }, [currentLang.dir, language]);

  useEffect(() => {
    setWorkPage(0);
    setEducationPage(0);
  }, [language]);

  useEffect(() => {
    const modalIsOpen =
      workModalOpen || eduModalOpen;

    document.body.style.overflow = modalIsOpen
      ? 'hidden'
      : '';

    return () => {
      document.body.style.overflow = '';
    };
  }, [workModalOpen, eduModalOpen]);

  useEffect(() => {
    const handleEscape = (
      event: KeyboardEvent,
    ) => {
      if (event.key !== 'Escape') {
        return;
      }

      setWorkModalOpen(false);
      setSelectedWork(null);

      setEduModalOpen(false);
      setSelectedEdu(null);
    };

    window.addEventListener(
      'keydown',
      handleEscape,
    );

    return () => {
      window.removeEventListener(
        'keydown',
        handleEscape,
      );
    };
  }, []);

  const openWorkModal = (
    entry: WorkEntry,
  ) => {
    setSelectedWork(entry);
    setWorkModalOpen(true);
  };

  const closeWorkModal = () => {
    setWorkModalOpen(false);
    setSelectedWork(null);
  };

  const openEducationModal = (
    entry: EducationEntry,
  ) => {
    setSelectedEdu(entry);
    setEduModalOpen(true);
  };

  const closeEducationModal = () => {
    setEduModalOpen(false);
    setSelectedEdu(null);
  };

return (
    <main
      dir={currentLang.dir}
      className="
        flex
        min-h-dvh
        w-full
        flex-col
        justify-between
        overflow-x-hidden
        bg-cover
        bg-center
        bg-no-repeat
        px-3
        font-yeseva
        text-fuchsia-950
        lg:px-5
      "
      style={{ backgroundImage: "url('/images/BG (4).png')" }}
    >
      {/* Compact navbar */}
      <nav
        className="
          mx-auto
          flex
          min-h-11
          w-full
          max-w-[1750px]
          items-center
          justify-between
          gap-3
          rounded-xl
          px-4
          py-1
          mb-2
        "
      >
        <Image
          src={logo}
          alt="Zahra Nfls logo"
          priority
          className="
            w-48
            2xl:w-56
          "
        />

        <select
          value={language}
          onChange={(event) =>
            setLanguage(
              event.target.value as LanguageKey,
            )
          }
          aria-label="Select language"
          className="
            max-w-28
            shrink-0
            cursor-pointer
            rounded-lg
            border-fuchsia 950/45
            bg-fuchsia-950/20 transition  hover:bg-fuchsia-950/45 hover:text-white
            px-2
            py-1
            text-xs
            border-fuchsia-950 
            sm:max-w-none
            sm:px-3
          "
        >
          {Object.entries(LANGUAGES).map(
            ([key, languageInformation]) => (
              <option key={key} value={key}>
                {languageInformation.label}
              </option>
            ),
          )}
        </select>
      </nav>

      {/* Main layout */}
      <div
        className="
          mx-auto
          grid
          w-full
          max-w-[1750px]
          grid-cols-1
          items-start
          gap-3
          lg:grid-cols-[minmax(17rem,1fr)_minmax(42rem,2fr)_minmax(17rem,1fr)]
          lg:gap-5
        "
      >
        {/* Left column */}
        <aside
          className="
            order-2
            min-w-0
            rounded-2xl
            p-3
            lg:order-1
            lg:p-4
          "
        >
          <div className="flex min-w-0 flex-col gap-3 ">
            {/* Technical skills */}
            <section
              className="
                min-w-0
                rounded-xl
                p-3
                shadow-sm
            bg-fuchsia-950/20 transition 
              "
            >
              <h2 className="mb-1 text-sm  ">
                {t<string>(
                  'technicalSkills.title',
                )}
              </h2>

              <div
                className="
                  grid
                  min-w-0
                  grid-cols-2
                  items-start
                  gap-3
                "
              >
                {/* Front-end: left column */}
                <div className="min-w-0">
                  <h3 className="mb-1 text-xs underline">
                    {t<string>(
                      'technicalSkills.frontEnd.title',
                    )}
                  </h3>

                  <ul className="list-inside list-disc text-xs leading-[1.15rem]">
                    {(
                      t<SkillItem[]>(
                        'technicalSkills.frontEnd.skills',
                      ) ?? []
                    ).map((skill) => (
                      <li
                        key={`${skill.name}-${skill.url}`}
                        className="min-w-0 break-words"
                      >
                        <a
                          href={skill.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="
                            break-words
                            transition
                            hover:underline
                          "
                        >
                          {skill.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Back-end + learning: right column */}
                <div className="flex min-w-0 flex-col gap-3">
                  <div className="min-w-0">
                    <h3 className="mb-1 text-xs underline">
                      {t<string>(
                        'technicalSkills.backEnd.title',
                      )}
                    </h3>

                    <ul className="list-inside list-disc text-xs leading-[1.15rem]">
                      {(
                        t<SkillItem[]>(
                          'technicalSkills.backEnd.skills',
                        ) ?? []
                      ).map((skill) => (
                        <li
                          key={`${skill.name}-${skill.url}`}
                          className="min-w-0 break-words"
                        >
                          <a
                            href={skill.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="
                              break-words
                              transition
                              hover:underline
                            "
                          >
                            {skill.name}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="min-w-0">
                    <h3 className="mb-1 text-xs underline">
                      {t<string>(
                        'technicalSkills.currentlyLearning.title',
                      )}
                    </h3>

                    <ul className="list-inside list-disc text-xs leading-[1.15rem]">
                      {(
                        t<SkillItem[]>(
                          'technicalSkills.currentlyLearning.skills',
                        ) ?? []
                      ).map((skill) => (
                        <li
                          key={`${skill.name}-${skill.url}`}
                          className="min-w-0 break-words"
                        >
                          <a
                            href={skill.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="
                              break-words
                              transition
                              hover:underline
                            "
                          >
                            {skill.name}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            {/* Languages */}
            <section
              className="
                min-w-0
                rounded-xl
              bg-fuchsia-950/45
                p-3
                shadow-sm
                text-white
              "
            >
              <h2 className="mb-1 text-sm ">
                {t<string>('languages.title')}
              </h2>

              <div
                className="
                  grid
                  min-w-0
                  grid-cols-2
                  items-start
                  gap-3
                  text-xs
                "
              >
                <div className="min-w-0">
                  <h3 className="mb-1 text-xs underline">
                    {t<string>(
                      'languages.proficient.title',
                    )}
                  </h3>

                  <ul className="list-inside list-disc leading-[1.15rem]">
                    {(
                      t<string[]>(
                        'languages.proficient.list',
                      ) ?? []
                    ).map((spokenLanguage) => (
                      <li
                        key={spokenLanguage}
                        className="break-words"
                      >
                        {spokenLanguage}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="min-w-0">
                  <h3 className="mb-1 text-xs underline">
                    {t<string>(
                      'languages.currentlyLearning.title',
                    )}
                  </h3>

                  <ul className="list-inside list-disc leading-[1.15rem]">
                    {(
                      t<string[]>(
                        'languages.currentlyLearning.list',
                      ) ?? []
                    ).map((learningLanguage) => (
                      <li
                        key={learningLanguage}
                        className="break-words"
                      >
                        {learningLanguage}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          </div>
        </aside>

        {/* Middle column: yellow header + content container */}
        <div
          className="
            order-1
            flex
            min-w-0
            flex-col
            gap-2

            lg:order-2
          "
        >
          {/* Yellow header */}
          <header
            className="
              w-full
              rounded-2xl
              bg-fuchsia-950/45
              text-white
              px-4
              py-2
              text-center
              shadow-sm
              backdrop-blur-sm
            "
          >
            <h1 className="text-large md:text-4xl ">
              Zahra Anaflous
            </h1>

            <p className="text-xs md:text-[17px]">
              Junior Full Stack Developer
            </p>
          </header>


                    {/* About Me - Mobile only */}
          <section className="block lg:hidden rounded-xl bg-fuchsia-950/20 p-3 shadow-sm">
            <h2 className="mb-1 text-sm ">
              {t<string>('aboutMe.title')}
            </h2>

            <p className="break-words text-xs leading-[1.15rem]">
              {t<string>('aboutMe.description')}
            </p>
          </section>

          {/* Professional content container */}
          <section
            className="
              min-w-0
              rounded-2xl
              p-3
              lg:p-4
            "
          >
            {/* Professional trainings */}
            <section className="mb-3 min-w-0">
              <h2 className="mb-1 text-sm ">
                {t<string>(
                  'professionalTrainings.title',
                )}
              </h2>

              <div className="grid min-w-0 grid-cols-1 gap-2">
                {professionalTrainingEntries.map(
                  ([year, training]) => {
                    const entry =
                      training as TrainingEntry;

                    return (
                      <article
                        key={year}
                        className="
                          min-w-0
                          rounded-lg
                          bg-fuchsia-950/20
                          p-2
                          shadow-sm
                        "
                      >
                        <h3 className="break-words text-xs ">
                          {year}: {entry.role}
                        </h3>

                        {entry.organization && (
                          <p className="mt-1 break-words text-xs text-gray-700">
                            {entry.organization}
                          </p>
                        )}

                        {entry.description && (
                          <p className="mt-1 break-words text-xs leading-[1.1rem] text-gray-600">
                            {entry.description}
                          </p>
                        )}
                      </article>
                    );
                  },
                )}
              </div>
            </section>

            {/* Work experience */}
            <section className="mt-5 min-w-0">
              <div className="mb-1 flex items-center justify-between gap-2">
                <h2 className="min-w-0 text-sm ">
                  {t<string>(
                    'workExperience.title',
                  )}
                </h2>

                {workPageCount > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setWorkPage(
                        (previousPage) =>
                          (previousPage + 1) %
                          workPageCount,
                      )
                    }
                    aria-label={moreLabel}
                    className="
                      inline-flex
                      shrink-0
                      items-center
                      justify-center
                      rounded-full
                      bg-fuchsia-950/45 hover:bg-fuchsia-950/20
                      px-3
                      py-1
                      text-xs
                      text-white
                      shadow-sm
                      transition
                      focus:outline-none
                      focus:ring-2
                      focus:ring-fuchsia-300
                    "
                  >
                    {moreLabel}
                  </button>
                )}
              </div>

              <div className="relative min-w-0">
                {visibleWorkEntries.map(
                  (entry, indexInPage) => {
                    const globalIndex =
                      workPage * entriesPerPage +
                      indexInPage;

                    const isLeft =
                      globalIndex % 2 === 0;

                    return (
                      <article
                        key={`${entry.period}-${entry.role}-${globalIndex}`}
                        className={`
                          mb-2
                          flex
                          min-w-0
                          w-full
                          justify-center

                          ${
                            isLeft
                              ? 'lg:justify-start'
                              : 'lg:justify-end'
                          }
                        `}
                      >
                        <div
                          className="
                            relative
                            min-w-0
                            w-full
                            max-w-[24rem]

                            lg:mx-3
                          "
                        >
                          <div
                            className={`
                              min-w-0
                              rounded-lg
                              bg-fuchsia-950/45
                              p-3
                              shadow-sm
                              text-white
                              lg:p-4

                              ${
                                isLeft
                                  ? 'lg:mr-4 rtl:lg:ml-4 rtl:lg:mr-0'
                                  : 'lg:ml-4 rtl:lg:mr-4 rtl:lg:ml-0'
                              }
                            `}
                          >
                            <h3 className="break-words text-xs ">
                              {entry.period && (
                                <span>
                                  {entry.period}:{' '}
                                </span>
                              )}

                              </h3>
                              <h3 className="break-words text-xs ">
                              {entry.role}
                              </h3>

                            {entry.organization && (
                              <p className="mt-1 break-words text-xs text-gray-600">
                                {entry.organization}
                              </p>
                            )}

                            <div className="flex justify-end mt-[-0.5rem]">
                            <button
                              type="button"
                              onClick={() =>
                                openWorkModal(entry)
                              }
                              className="
                                mt-1
                                w-fit
                                cursor-pointer
                                text-[9px]
                                transition
                                hover:underline
                              "
                            >
                              {detailsLabel}
                            </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  },
                )}
              </div>
            </section>

            {/* Education */}
            <section className="min-w-0 mt-5">
              <div className="mb-1 flex items-center justify-between gap-2">
                <h2 className="min-w-0 text-sm ">
                  {t<string>('education.title')}
                </h2>

                {educationPageCount > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setEducationPage(
                        (previousPage) =>
                          (previousPage + 1) %
                          educationPageCount,
                      )
                    }
                    aria-label={moreLabel}
                    className="
                      inline-flex
                      shrink-0
                      items-center
                      justify-center
                      rounded-full
                    bg-fuchsia-950/45 hover:bg-fuchsia-950/20
                      px-3
                      py-1
                      text-xs
                      
                      text-white
                      shadow-sm
                      transition


                      focus:outline-none
                      focus:ring-2
                      focus:ring-blue-300
                    "
                  >
                    {moreLabel}
                  </button>
                )}
              </div>

              <ul
                className="
                  grid
                  min-w-0
                  grid-cols-1
                  gap-2

                  sm:grid-cols-2
                "
              >
                {visibleEducationEntries.map(
                  ([year, education]) => {
                    const entry =
                      education as EducationEntry;

                    return (
                      <li
                        key={year}
                        className="
                          flex
                          min-h-[5rem]
                          min-w-0
                          flex-col
                          justify-between
                          gap-2
                          rounded-lg
                          bg-fuchsia-950/20
                          p-3
                          text-xs
                          shadow-sm
                        "
                      >
                        <div className="min-w-0">
                          <h3 className="break-words text-xs ">
                            {year}:{' '}
                          </h3>
                          <h3 className="break-words text-xs ">
                            {entry.degree}
                          </h3>

                          {entry.institution && (
                            <p className="mt-1 break-words text-xs text-gray-700">
                              {entry.institution}
                            </p>
                          )}
                        </div>
                        <div className="flex justify-end mt-[-1rem]">
                        <button
                          type="button"
                          onClick={() =>
                            openEducationModal(entry)
                          }
                          className="
                            w-fit
                            cursor-pointer
                            text-[9px]
                            transition
                            hover:underline
                          
                          "
                        >
                          {detailsLabel}
                        </button>
                        </div>
                            
                      </li>
                    );
                  },
                )}
              </ul>
            </section>
          </section>
        </div>

        {/* Right column */}
        <aside
          className="
            order-3
            min-w-0
            rounded-2xl
            p-3
            

            lg:order-3
            lg:p-4
          "
        >
          <div className="flex min-w-0 flex-col gap-3">
            {/* About me */}
            <section
              className="
                hidden
                lg:block
                min-w-0
                rounded-xl
                bg-fuchsia-950/20
                p-3
                shadow-sm
               
                "
            >
              <h2 className="mb-1 text-sm ">
                {t<string>('aboutMe.title')}
              </h2>

              <p className="break-words text-xs leading-[1.15rem]">
                {t<string>(
                  'aboutMe.description',
                )}
              </p>
            </section>

            {/* Soft skills */}
            <section
              className="
                min-w-0
                rounded-xl
                bg-fuchsia-950/45
                text-white
                p-3
                shadow-sm
              "
            >
              <h2 className="mb-1 text-sm ">
                {t<string>('softSkills.title')}
              </h2>

              <ul className="list-inside list-disc text-xs leading-[1.15rem]">
                {(
                  t<string[]>(
                    'softSkills.list',
                  ) ?? []
                ).map((skill) => (
                  <li
                    key={skill}
                    className="break-words"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </section>

            {/* Hobbies */}
            <section
              className="
                min-w-0
                rounded-xl
                bg-fuchsia-950/20
                p-3
                shadow-sm
              "
            >
              <h2 className="mb-1 text-sm ">
                {t<string>('hobbies.title')}
              </h2>

              <ul className="list-inside list-disc text-xs leading-[1.15rem]">
                {(
                  t<string[]>(
                    'hobbies.list',
                  ) ?? []
                ).map((hobby) => (
                  <li
                    key={hobby}
                    className="break-words"
                  >
                    {hobby}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </aside>
      </div>

      {/* Work modal */}
      {workModalOpen && selectedWork && (
        <div
          role="presentation"
          onMouseDown={closeWorkModal}
          className="
            fixed
            inset-0
            z-50
            flex
            items-center
            justify-center
            bg-black/45
            p-3
            backdrop-blur-sm

            sm:p-4
          "
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="work-modal-title"
            onMouseDown={(event) =>
              event.stopPropagation()
            }
            className="
              relative
              max-h-[85dvh]
              w-full
              max-w-2xl
              overflow-y-auto
              rounded-2xl
              bg-white
              p-4
              shadow-2xl

              sm:p-6
            "
          >
            <button
              type="button"
              onClick={closeWorkModal}
              aria-label={closeLabel}
              className="
                absolute
                end-3
                top-3
                inline-flex
                size-8
                items-center
                justify-center
                rounded-full
                text-gray-500
                transition

                hover:bg-gray-100
                hover:text-gray-800
              "
            >
              <X size={19} />
            </button>

            <h2
              id="work-modal-title"
              className="mb-1 pe-10 text-lg"
            >
              {selectedWork.role}
            </h2>

            {selectedWork.period && (
              <p className="mb-1 text-sm font-medium text-gray-700">
                {selectedWork.period}
              </p>
            )}

            {selectedWork.organization && (
              <p className="mb-3 text-sm text-gray-700">
                {selectedWork.organization}
              </p>
            )}

            {selectedWork.description && (
              <p className="mb-4 text-sm leading-relaxed text-gray-600">
                {selectedWork.description}
              </p>
            )}

            {selectedWork.responsibilities &&
              selectedWork.responsibilities.length >
                0 && (
                <ul className="mb-4 list-inside list-disc space-y-1 text-sm text-gray-600">
                  {selectedWork.responsibilities.map(
                    (
                      responsibility,
                      index,
                    ) => (
                      <li
                        key={`${responsibility}-${index}`}
                        className="break-words"
                      >
                        {responsibility}
                      </li>
                    ),
                  )}
                </ul>
              )}

        {selectedWork.projects &&
  selectedWork.projects.length > 0 && (
    <div>
      <h3 className="mb-2 text-sm">
        {projectsLabel}
      </h3>

      <ul className="space-y-2 text-sm text-gray-600">
        {selectedWork.projects.map(
          (project, index) => (
            <li
              key={`${project.name}-${project.github ?? project.demo ?? index}`}
              className="break-words"
            >
              <p className="font-medium text-gray-800">
                {project.name}
              </p>

              <div className="flex flex-wrap gap-3">
                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-fuchsia-700 transition hover:underline"
                  >
                    GitHub
                  </a>
                )}

                {project.demo && (
                  <a
                    href={project.demo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-fuchsia-700 transition hover:underline"
                  >
                    Live Demo
                  </a>
                )}
              </div>
            </li>
          ),
        )}
      </ul>
    </div>
  )}

</section>
</div>
)}

      {/* Education modal */}
      {eduModalOpen && selectedEdu && (
        <div
          role="presentation"
          onMouseDown={closeEducationModal}
          className="
            fixed
            inset-0
            z-50
            flex
            items-center
            justify-center
            bg-black/45
            p-3
            backdrop-blur-sm
            sm:p-4
          "
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="education-modal-title"
            onMouseDown={(event) =>
              event.stopPropagation()
            }
            className="
              relative
              max-h-[85dvh]
              w-full
              max-w-2xl
              overflow-y-auto
              rounded-2xl
              bg-white
              p-4
              shadow-2xl
              sm:p-6
            "
          >
            <button
              type="button"
              onClick={closeEducationModal}
              aria-label={closeLabel}
              className="
                absolute
                end-3
                top-3
                inline-flex
                size-8
                items-center
                justify-center
                rounded-full
                text-gray-500
                transition
                hover:bg-gray-100
                hover:text-gray-800
              "
            >
              <X size={19} />
            </button>

            <h2
              id="education-modal-title"
              className="mb-2 pe-10 text-lg"
            >
              {selectedEdu.degree}
            </h2>
            
            {selectedEdu.institution && (
              <p className="mb-3 text-sm font-medium text-gray-700">
                {selectedEdu.institution}
              </p>
            )}

            {selectedEdu.description && (
              <p className="mb-4 text-sm leading-relaxed text-gray-600">
                {selectedEdu.description}
              </p>
            )}

            {selectedEdu.details &&
              selectedEdu.details.length > 0 && (
                <ul className="list-inside list-disc space-y-1 text-sm text-gray-600">
                  {selectedEdu.details.map(
                    (detail, index) => (
                      <li
                        key={`${detail}-${index}`}
                        className="break-words"
                      >
                        {detail}
                      </li>
                    ),
                  )}
                </ul>
              )}
          </section>
        </div>
      )}

      <div>
          <footer className=" text-gray-500 text-center text-xs md:text-[10px]">
    <p>© 2026 Zahra Nfls カルマ. All rights reserved.</p>
</footer>
      </div>
    </main>
  );
}