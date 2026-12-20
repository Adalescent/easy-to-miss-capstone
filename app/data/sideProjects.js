/*
  The Side projects page (/side-projects): things Nykayla makes outside the
  capstone. Visitors can look around; buying is never needed to use the site.

  Links carry ?utm_source=easy-to-miss so Shopify's reports (Analytics ›
  Sessions by referrer) show visits that came from this website.
  To add a product, copy one entry in `products` and change it.
*/

const FROM_SITE = "utm_source=easy-to-miss&utm_medium=side-projects";

export const SIDE_PROJECTS = [
  {
    id: "lighthouse-ask",
    name: "Lighthouse Ask",
    kind: "Online shop on Shopify",
    blurb:
      "Ready-to-use AI prompts for the everyday jobs of being an adult, for anyone who has heard about AI but isn’t sure what to type.",
    url: `https://6z1v-dm8nyh-vj.myshopify.com/?${FROM_SITE}`,
    products: [
      {
        id: "life-admin-vault",
        title: "ChatGPT Life Admin Vault",
        price: "$15",
        format: "Instant download",
        blurb:
          "Copy-and-paste prompts for everyday chores: meal plans from what’s in the fridge, budgets, complaint letters, bill-negotiation scripts, kids’ schedules, travel plans and job applications.",
        url: `https://6z1v-dm8nyh-vj.myshopify.com/products/chatgpt-life-admin-vault?${FROM_SITE}`,
        image:
          "https://cdn.shopify.com/s/files/1/1058/0164/6402/files/product-anchor-hero_d2ea1011-e64e-419a-ae72-a84e7a8c3937.jpg?v=1797729145&width=720",
        alt: "ChatGPT Prompt Pack for Everyday Life Admin",
      },
    ],
  },
];
