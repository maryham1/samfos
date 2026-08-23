import {
  ArrowRight,
  Cog,
  Snowflake,
  Sun,
  Zap,
  BadgeCheck,
  Users,
  Clock3,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

// services
export const services = [
  {
    title: "Mechanical Services",
    description:
      "Comprehensive mechanical solutions including plumbing, drainage, HVAC, firefighting, water treatment and more.",
    icon: Cog,
    href: "/services",
  },
  {
    title: "Electrical Services",
    description:
      "Power systems, lighting, control systems, wiring, installation and maintenance for reliable electrical solutions.",
    icon: Zap,
    href: "/services",
  },
  {
    title: "Air Conditioning Services",
    description:
      "Supply, installation and maintenance of air conditioning systems for residential, commercial and industrial use.",
    icon: Snowflake,
    href: "/services",
  },
  {
    title: "Solar & Power Solutions",
    description:
      "Solar system design, supply, installation, inverters, batteries and energy solutions for homes and businesses.",
    icon: Sun,
    href: "/services",
  },
];

// strength
export const strengths = [
  {
    icon: BadgeCheck,
    title: "Quality & Safety",
    description: "We deliver quality work with a strong safety culture.",
  },
  {
    icon: Users,
    title: "Experienced Team",
    description: "Skilled professionals with years of industry experience.",
  },
  {
    icon: Clock3,
    title: "Reliable & Efficient",
    description: "Timely delivery of effective and sustainable solutions.",
  },
  {
    icon: ShieldCheck,
    title: "Customer Satisfaction",
    description: "Your satisfaction is our top priority.",
  },
];

export const projects = [
  {
    title: "Electrical Installation",
    description:
      "Installation of electrical distribution and control systems designed for reliable and efficient power delivery.",
    image: "/samfos-projects/project8.jpg",
  },
  {
    title: "Mechanical Installation",
    description:
      "Professional mechanical installation and engineering solutions for industrial and commercial facilities.",
    image: "/samfos-projects/mechanical.png",
  },
  {
    title: "Air Conditioning Installation",
    description:
      "Installation of efficient air conditioning systems designed for comfortable and reliable indoor environments.",
    image: "/samfos-projects/project2.jpg",
  },
  {
    title: "Solar Power Installation",
    description:
      "Solar power system installation providing dependable and sustainable energy solutions.",
    image: "/samfos-projects/project5.jpg",
  },
  {
    title: "Power Distribution System",
    description:
      "Power distribution and control systems installed to improve safety, reliability and efficiency.",
    image: "/samfos-projects/project4.jpg",
  },
];

export const servicess = [
  {
    title: "Mechanical Services",
    description:
      "We provide advanced mechanical solutions including HVAC systems, plumbing, ventilation, fabrication and equipment installation.",
    image: "/samfos-projects/mechanical.png",
    icon: Cog,
    subServices: [
      "HVAC System Design & Installation",
      "Plumbing & Pipe Fitting",
      "Ventilation & Exhaust Systems",
      "Equipment Maintenance",
      "Fire Fighting System",
      "Sprinkler System",
    ],
  },

  {
    title: "Electrical Services",
    description:
      "Our electrical services cover power distribution, lighting, wiring, testing and commissioning for safe and efficient operations.",
    image: "/samfos-projects/project8.jpg",
    icon: Zap,
    subServices: [
      "Electrical Installations",
      "Power Distribution",
      "Lighting Solutions",
      "Testing & Commissioning",
      "Fire Alarm System",
      "Access Control Systems",
    ],
  },

  {
    title: "Air Conditioning Services",
    description:
      "We design, supply, install and maintain air conditioning systems that ensure comfort, efficiency and clean indoor air quality.",
    image: "/samfos-projects/project2.jpg",
    icon: Snowflake,
    subServices: [
      "AC System Installation",
      "Preventive Maintenance",
      "Repairs & Servicing",
      "Ducted Unit & Duct Works",
      "Extraction System",
      "Air Quality Solutions",
    ],
  },

  {
    title: "Solar & Power Solutions",
    description:
      "We harness clean energy to power your world with reliable and sustainable solar and power backup solutions.",
    image: "/samfos-projects/project5.jpg",
    icon: Sun,
    subServices: [
      "Solar System Design & Installation",
      "Inverters & Battery Systems",
      "Hybrid Power Solutions",
      "Solar Panel Maintenance",
      "Battery Backup Solutions",
      "Energy Consultation",
    ],
  },
];
