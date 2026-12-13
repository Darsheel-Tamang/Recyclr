export const mockResult = {
  items: [
    { name: "Plastic bottle", material: "PET plastic", recyclable: "yes", est_weight_g: 25, note: "Rinse and remove the cap" },
    { name: "Cardboard box", material: "Cardboard", recyclable: "yes", est_weight_g: 150, note: "Flatten it, keep it dry" },
    { name: "Old jeans", material: "Cotton denim", recyclable: "partly", est_weight_g: 500, note: "Better reused than recycled" }
  ],
  total_weight_g: 675,
  waste_saved_kg: 0.68,
  projects: [
    {
      title: "Vertical herb garden",
      difficulty: "Easy", time: "45 min",
      materials_used: ["Plastic bottle"],
      extra_tools: ["Scissors", "String"],
      steps: ["Rinse the bottle.", "Cut a rectangular opening on one side.", "Poke drainage holes in the bottom.", "Fill with soil and plant herbs.", "Hang it with string."],
      safety: "Sand or tape sharp plastic edges."
    },
    {
      title: "Desk organizer",
      difficulty: "Easy", time: "30 min",
      materials_used: ["Cardboard box"],
      extra_tools: ["Scissors", "Glue"],
      steps: ["Cut the box into 3 pieces of different heights.", "Glue them side by side.", "Cover with paper or paint."],
      safety: "Use scissors carefully."
    }
  ]
}