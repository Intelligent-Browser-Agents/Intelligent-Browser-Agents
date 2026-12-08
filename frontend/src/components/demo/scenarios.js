export const products = [
  { name: "Studio Headphones", price: 89 },
  { name: "Metro Wireless Headphones", price: 64 },
  { name: "Travel Headphones", price: 79 },
];

export const openingHours = [
  ["Monday–Friday", "9:00 AM–6:00 PM"],
  ["Saturday", "10:00 AM–4:00 PM"],
  ["Sunday", "Closed"],
];

export const scenarios = [
  {
    id: "shopping",
    prompt: "Find wireless headphones under $75.",
    site: "Fieldwork Shop",
    url: "fieldwork.example",
    steps: [
      { message: "I’ll start at Fieldwork Shop.", address: "/search" },
      { message: "I’m searching for wireless headphones.", field: "query", value: "Wireless headphones" },
      { message: "I’ll narrow the results to options under $75.", target: "filter", address: "/results", filtered: true },
      { message: "One pair fits. I’ll open it to check the price.", target: "product", address: "/products/metro", opened: true },
    ],
    result: "Metro Wireless Headphones fit your budget at $64.",
  },
  {
    id: "form",
    prompt: "Fill out and submit a sample volunteer form.",
    site: "Parkside Volunteers",
    url: "parkside.example",
    steps: [
      { message: "I’ll open the volunteer signup form.", address: "/volunteer" },
      {
        message: "I’m entering the sample name, Edwin Villanueva.", field: "name", value: "Edwin Villanueva"
      },
      { message: "I’ll add the sample email address.", field: "email", value: "Edwin@example.com" },
      { message: "Both fields are filled in. I’ll submit the form.", target: "submit", submitted: true },
    ],
    result: "The sample form was submitted for Edwin Villanueva.",
  },
  {
    id: "research",
    prompt: "Find the library’s Saturday opening hours.",
    site: "Maple Library",
    url: "maple-library.example",
    steps: [
      { message: "I’ll open the Maple Library website.", address: "/home" },
      { message: "I found the opening hours page.", target: "hours", address: "/hours", opened: true },
      { message: "I’m checking the Saturday listing.", target: "saturday" },
    ],
    result: "The library is open Saturdays from 10:00 AM to 4:00 PM.",
  },
];

