"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
import { motion } from "framer-motion";
import "../../lib/reducedMotion";

type FAQItem = {
  id: number;
  question: string;
  answer: string;
};

const faqData: FAQItem[] = [
  {
    id: 1,
    question: "What does Spark & Co do, and who is it for?",
    answer:
      "We help you reach your business objectives by deploying reliable software systems that bring clarity, efficiency and structure to how your product gets built. Founders with an AI prototype come to us to get it into production (Build). Businesses without a dev team come to streamline without taking on the engineering burden (Streamline). Businesses that already have engineers use us to gain speed and visibility, through our platform, our forward-deployed engineers (FDEs), or both (Scale).",
  },
  {
    id: 2,
    question: "What does working with you look like?",
    answer:
      "Each path follows five clear steps, beginning with scoping (product discovery) and ending in launch and ongoing improvement. Work happens in short cycles (agile sprints), and your client portal keeps you current at every stage, so you always know what ships next and how it's performing. You stay in control without having to manage day-to-day development.",
  },
  {
    id: 3,
    question: "What outcomes can I expect?",
    answer:
      "You get software you can trust to reach your business goals, along with delivery you can see as it happens. The codebase stays maintainable for people and AI alike. Automated testing, CI/CD, monitoring and reporting sit underneath and make that assurance real.",
  },
  {
    id: 4,
    question: "How do you price your services?",
    answer:
      "Pricing is value-based and shaped by what your project needs. Depending on the engagement, it can include per-engineer pricing, platform licensing, and implementation or consulting fees. Hiring our engineers brings the platform along with them. If you tell us what you're trying to achieve, we'll recommend the setup that fits.",
  },
  {
    id: 5,
    question: "What is the Spark platform?",
    answer:
      "It's the client portal our delivery runs on, designed so you always know where things stand. From one place you can track every ticket, review demos and test results, and approve work. You can also ask questions about your app and data in plain language. Delivery metrics such as DORA (the standard measures of delivery speed and stability) are always on hand, so nothing happens in a black box.",
  },
  {
    id: 6,
    question: "Do you work with existing systems, or alongside my team?",
    answer:
      "We work with new and existing systems alike, whether that means building from scratch or improving and scaling what's already running. Where you have engineers, we can work next to them, support them or take ownership of specific areas. We also connect with the ticketing tools you already use, such as Linear or Jira.",
  },
  {
    id: 7,
    question: "How are you different from AI tools like Cursor or ChatGPT?",
    answer:
      "AI tools generate code, but they don't take responsibility for delivering it. We do. That means structured requirements, review, testing, deployment and monitoring, with engineers standing behind the result. AI makes us faster, and the structure around it is what makes the result reliable.",
  },
  {
    id: 8,
    question: "How do you use AI, and how do you keep quality high?",
    answer:
      "We use AI extensively, but always inside a structured workflow (AI-assisted delivery). Before anything ships, it passes quality gates such as code standards, automated tests, validation pipelines and human review. AI-generated work is never released without verification.",
  },
  {
    id: 9,
    question: "How fast can you build, and does it stay fast?",
    answer:
      "Fast, and it stays that way as the project grows. Many teams build quickly at the start and then slow down once the code begins to bloat. Because we apply real engineering discipline, the codebase stays clean and modular, and the product never becomes unmanageable for people or for AI.",
  },
  {
    id: 10,
    question: "What happens after launch, or if something goes wrong?",
    answer:
      "We stay on it. Systems ship with monitoring, alerting and rollback, and a support process sits behind them so someone is on top of any issue as soon as it happens. Problems get caught early, contained and resolved with minimal disruption, and after launch we keep improving the product alongside you.",
  },
  {
    id: 11,
    question: 'What does "production-ready" actually mean?',
    answer:
      "Production-ready software is tested, deployable, observable and maintainable, which goes well beyond simply functioning. It's also SLA-ready: a service-level agreement and a support system stand behind it, so if something fails, someone is accountable and already on it.",
  },
  {
    id: 12,
    question: "Who owns the IP of the work created?",
    answer:
      "You own 100% of the intellectual property. Once you've paid, all code, infrastructure and deliverables transfer to you, and there's no lock-in.",
  },
  {
    id: 13,
    question: "Who works on my project, and how is it kept secure?",
    answer:
      "We're a Canadian-based agency working with a vetted nearshore and global team, chosen for strong timezone overlap and consistent standards. On security, we follow industry-standard practices, including access control, least-privilege permissions, secure credential management and monitored environments. Our processes align with SOC 2–style controls even where formal certification isn't required.",
  },
];

function FAQSection() {
  return (
    <section className="w-full bg-base py-20 ">
      <div className="max-w-[850px] mx-auto px-4 md:px-8 lg:px-0">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="font-display text-largeBody md:text-heading1 text-center tracking-tight text-text leading-tight">
            Frequently Asked Questions
          </h2>
          <p className="mt-4 mb-10 w-full max-w-[650px] mx-auto text-center text-body font-normal leading-snug text-text">
            Everything you need to know about working with us, from ownership
            and security to delivery and pricing.
          </p>
        </motion.div>

        <Accordion.Root
          type="single"
          collapsible
        >
          {faqData.map((faq, index) => (
            <motion.div
              key={faq.id}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
            >
              <Accordion.Item
                value={`item-${faq.id}`}
                className="group border border-text/20 bg-base text-text overflow-hidden transition-colors duration-300 hover:bg-neutralOne hover:text-text data-[state=open]:bg-neutralOne data-[state=open]:text-text"
              >
                <Accordion.Header>
                  <Accordion.Trigger className="w-full flex items-center justify-between px-6 py-5 text-left">
                    <span className="text-body md:text-heading2 font-normal pr-4 text-inherit [font-family:var(--font-title)]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className="w-5 h-5 md:w-6 md:h-6 shrink-0 text-inherit transition-transform duration-300 group-data-[state=open]:rotate-180"
                      aria-hidden="true"
                    />
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="overflow-hidden data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up">
                  <div className="px-6 pb-5 pt-1">
                    <p className="text-body leading-relaxed text-inherit [font-family:var(--font-body)]">
                      {faq.answer}
                    </p>
                  </div>
                </Accordion.Content>
              </Accordion.Item>
            </motion.div>
          ))}
        </Accordion.Root>
      </div>
    </section>
  );
}

export default FAQSection;
