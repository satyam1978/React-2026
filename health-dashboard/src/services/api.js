const API_URL = 'https://fedskillstest.coalitiontechnologies.workers.dev';
const AUTH_HEADER = 'Basic ' + btoa('coalition:skills-test');

export const getJessicaData = async () => {
  try {
    const response = await fetch(API_URL, {
      headers: { 'Authorization': AUTH_HEADER }
    });
    const data = await response.json();
    return data.find(p => p.name === "Jessica Taylor");
  } catch (error) {
    console.error("Error fetching patient data:", error);
  }
};