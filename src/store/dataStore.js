const AGENCY_LIST = [
  "分公司合计",
  "天府",
  "高新",
  "新都",
  "武侯",
  "青羊",
  "自贡",
  "乐山",
  "宜宾",
  "泸州",
  "资阳",
  "德阳",
  "达州",
];

const rawData = [
  {
    vehicle: "家自车",
    total: 28000,
    fuel: 23000,
    newEnergy: 5000,
    agency: "分公司合计",
  },
  {
    vehicle: ">9吨货",
    total: 5000,
    fuel: 5000,
    newEnergy: 0,
    agency: "分公司合计",
  },
  {
    vehicle: "摩托车",
    total: 2200,
    fuel: 2000,
    newEnergy: 200,
    agency: "分公司合计",
  },
  {
    vehicle: "2-9吨货",
    total: 500,
    fuel: 500,
    newEnergy: 0,
    agency: "分公司合计",
  },
  {
    vehicle: "<2吨货",
    total: 3000,
    fuel: 3000,
    newEnergy: 0,
    agency: "分公司合计",
  },
  {
    vehicle: "网约车",
    total: 2000,
    fuel: 0,
    newEnergy: 2000,
    agency: "分公司合计",
  },
  {
    vehicle: "出租车",
    total: 300,
    fuel: 300,
    newEnergy: 0,
    agency: "分公司合计",
  },
];

const processedData = [];

const filters = {
  vehicles: [],
  energies: [],
  agencies: [],
};

function toRatio(numerator, denominator) {
  return denominator > 0 ? ((numerator / denominator) * 100).toFixed(1) : "0.0";
}

export function updateProcessedData() {
  processedData.length = 0;
  rawData.forEach((item) => {
    processedData.push({
      ...item,
      newEnergyRatio: toRatio(item.newEnergy, item.total),
      fuelRatio: toRatio(item.fuel, item.total),
    });
  });
}

updateProcessedData();

export function getRawData() {
  return rawData;
}

export function getProcessedData() {
  return processedData;
}

export function getFilters() {
  return filters;
}

export function getAgencies() {
  return AGENCY_LIST.slice();
}

export function toggleVehicleFilter(value) {
  const index = filters.vehicles.indexOf(value);
  if (index > -1) {
    filters.vehicles.splice(index, 1);
    return false;
  }
  filters.vehicles.push(value);
  return true;
}

export function toggleEnergyFilter(value) {
  const index = filters.energies.indexOf(value);
  if (index > -1) {
    filters.energies.splice(index, 1);
    return false;
  }
  filters.energies.push(value);
  return true;
}

export function toggleAgencyFilter(value) {
  const index = filters.agencies.indexOf(value);
  if (index > -1) {
    filters.agencies.splice(index, 1);
    return false;
  }
  filters.agencies.push(value);
  return true;
}

export function resetFilterState() {
  filters.vehicles.length = 0;
  filters.energies.length = 0;
  filters.agencies.length = 0;
}

export function getFilteredData() {
  let data = processedData.map((item) => ({ ...item }));

  if (filters.vehicles.length > 0) {
    data = data.filter((item) => filters.vehicles.includes(item.vehicle));
  }

  if (filters.energies.length > 0) {
    data = data.map((item) => {
      const entry = { ...item };
      const hasFuel = filters.energies.includes("燃油");
      const hasNewEnergy = filters.energies.includes("新能源");

      if (hasFuel && !hasNewEnergy) {
        entry.newEnergy = 0;
        entry.total = entry.fuel;
      } else if (!hasFuel && hasNewEnergy) {
        entry.fuel = 0;
        entry.total = entry.newEnergy;
      }

      entry.newEnergyRatio = toRatio(entry.newEnergy, entry.total);
      entry.fuelRatio = toRatio(entry.fuel, entry.total);

      return entry;
    });
  }

  if (filters.agencies.length > 0) {
    data = data.filter((item) => filters.agencies.includes(item.agency));
  }

  return data.sort((a, b) => b.total - a.total);
}

export function addRecord(record) {
  rawData.push({ ...record });
  updateProcessedData();
}

export function updateRecord(index, record) {
  if (index < 0 || index >= rawData.length) return;
  rawData[index] = { ...record };
  updateProcessedData();
}

export function deleteRecord(index) {
  if (index < 0 || index >= rawData.length) return;
  rawData.splice(index, 1);
  updateProcessedData();
}

export function replaceAllData(dataset) {
  rawData.length = 0;
  dataset.forEach((item) => {
    rawData.push({ ...item });
  });
  updateProcessedData();
}
