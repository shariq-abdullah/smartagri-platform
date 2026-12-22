// Fixed topics only. A question never leaves this application.
export function guidance(question: string) {
  const topics: [RegExp, string][] = [
    [/yellow|disease|spot|pest|leaf|leaves|fung|کیڑ|بیمار/i,
     "Inspect both sides of affected leaves. Note how many plants are affected, when symptoms started and any recent changes in weather or inputs. Share those observations with a local agronomist for diagnosis."],
    [/rain|weather|water|irrigat|پانی|بارش/i,
     "Check the forecast and soil moisture at root depth before irrigating. After rain, check again before deciding how much water to add. Record the date and amount for the next comparison."],
    [/fertili|nutrient|soil|کھاد/i,
     "Record the crop stage and your latest soil test. Compare these with local recommendations for your crop before choosing a nutrient plan."],
    [/rotat|rotation/i,
     "List the crops grown in this field over the last few seasons. Consider a different crop family for the next season and check local planting windows."],
    [/harvest|yield|revenue|profit|cost/i,
     "Record harvested weight and area for each field. Divide weight by area to compare yields. For a margin estimate, subtract recorded costs from sales for the same season."],
    [/plant|seed|sow|spacing|بیج/i,
     "Check the local planting window and soil temperature for your crop. Follow the seed supplier’s spacing and depth guidance, then record the sowing date."],
  ];
  return topics.find(([pattern]) => pattern.test(question))?.[1] ??
    "Choose a topic for general guidance. Try irrigation, soil, sowing, crop rotation, leaf symptoms or harvest records.";
}
