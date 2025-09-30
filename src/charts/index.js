import * as echarts from "echarts/core";
import { BarChart, PieChart, TreemapChart, SunburstChart, LineChart } from "echarts/charts";
import { GridComponent, TooltipComponent, LegendComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import { getFilteredData } from "../store/dataStore.js";

echarts.use([BarChart, PieChart, TreemapChart, SunburstChart, LineChart, GridComponent, TooltipComponent, LegendComponent, CanvasRenderer]);

const COLOR_FUEL = "#f4a261";
const COLOR_NEW_ENERGY = "#7bd88f";
const COLOR_TOTAL = "#6ea8fe";

function prepareChart(domId) {
  const dom = document.getElementById(domId);
  if (!dom) {
    console.warn(`未找到图表容器: ${domId}`);
    return null;
  }

  const existing = echarts.getInstanceByDom(dom);
  if (existing) {
    existing.dispose();
  }

  return echarts.init(dom);
}

function initChart1() {
  const data = getFilteredData();
  const chart = prepareChart("chart1");
  if (!chart) {
    return;
  }

  const categories = data.map((item) => item.vehicle);
  const fuelSeries = data.map((item) => item.fuel);
  const newEnergySeries = data.map((item) => item.newEnergy);
  const totals = data.map((item) => item.total);

  if (categories.length === 0) {
    chart.setOption({
      backgroundColor: "transparent",
      title: {
        text: "暂无新能源占比数据",
        left: "center",
        top: "middle",
        textStyle: { color: "#94A3B8", fontSize: 16 },
      },
    });
    window.addEventListener("resize", () => chart.resize());
    return;
  }

  const option = {
    backgroundColor: "transparent",
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
      backgroundColor: "rgba(26, 26, 30, 0.95)",
      borderColor: "#2A2A2E",
      textStyle: { color: "#EDEDED" },
      formatter: function (params) {
        let result = `${params[0].name}<br/>`;
        let total = 0;
        params.forEach((item) => {
          result += `${item.marker}${item.seriesName}: ${item.value.toLocaleString()} 万元<br/>`;
          total += item.value;
        });
        result += `<b>合计: ${total.toLocaleString()} 万元</b>`;
        return result;
      },
    },
    legend: {
      data: ["燃油", "新能源"],
      textStyle: { color: "#9AA0A6" },
      top: 10,
    },
    grid: {
      left: "3%",
      right: "4%",
      bottom: "3%",
      containLabel: true,
    },
    xAxis: {
      type: "category",
      data: categories,
      axisLine: { lineStyle: { color: "#2A2A2E" } },
      axisLabel: { color: "#9AA0A6", rotate: 20 },
    },
    yAxis: {
      type: "value",
      name: "保费(万元)",
      nameTextStyle: { color: "#9AA0A6" },
      axisLine: { lineStyle: { color: "#2A2A2E" } },
      axisLabel: { color: "#9AA0A6" },
      splitLine: { lineStyle: { color: "#2A2A2E" } },
    },
    series: [
      {
        name: "燃油",
        type: "bar",
        stack: "total",
        data: fuelSeries,
        itemStyle: { color: COLOR_FUEL },
      },
      {
        name: "新能源",
        type: "bar",
        stack: "total",
        data: newEnergySeries,
        itemStyle: { color: COLOR_NEW_ENERGY },
        label: {
          show: true,
          position: "top",
          formatter: function (params) {
            return totals[params.dataIndex].toLocaleString();
          },
          color: "#EDEDED",
          fontSize: 11,
        },
      },
    ],
  };

  chart.setOption(option);
  window.addEventListener("resize", () => chart.resize());
}

function initChart2() {
  const rawData = getFilteredData();
  const chart = prepareChart("chart2");
  if (!chart) {
    return;
  }

  const treeData = rawData.map((item) => ({
    name: item.vehicle,
    value: item.total,
    ratio: parseFloat(item.newEnergyRatio),
  }));

  const option = {
    backgroundColor: "transparent",
    tooltip: {
      trigger: "item",
      backgroundColor: "rgba(26, 26, 30, 0.95)",
      borderColor: "#2A2A2E",
      textStyle: { color: "#EDEDED" },
      formatter: function (params) {
        return `${params.name}<br/>总保费: ${params.value.toLocaleString()} 万元<br/>新能源占比: ${params.data.ratio}%`;
      },
    },
    series: [
      {
        type: "treemap",
        data: treeData,
        roam: false,
        nodeClick: false,
        zoomToNodeRatio: 0,
        breadcrumb: { show: false },
        label: {
          show: true,
          formatter: "{b}",
          color: "#E2E8F0",
          fontSize: 16,
          overflow: "truncate",
        },
        itemStyle: {
          borderColor: "rgba(15, 23, 42, 0.6)",
          borderWidth: 3,
          gapWidth: 4,
        },
        levels: [
          {
            itemStyle: {
              borderWidth: 0,
              gapWidth: 8,
            },
          },
          {
            color: ["#f7c59f", "#f9d976", "#8fd3a5"],
            colorSaturation: [0.25, 0.75],
            itemStyle: {
              borderColor: "rgba(15, 23, 42, 0.45)",
              borderWidth: 2,
              gapWidth: 3,
            },
          },
        ],
        visualMin: 0,
        visualMax: 100,
        visualDimension: "ratio",
      },
    ],
  };

  chart.setOption(option);
  window.addEventListener("resize", () => chart.resize());
}

function initChart4() {
  const sorted = getFilteredData().slice().sort((a, b) => {
    return parseFloat(b.newEnergyRatio) - parseFloat(a.newEnergyRatio);
  });
  const chart = prepareChart("chart4");
  if (!chart) {
    return;
  }

  const categories = sorted.map((item) => item.vehicle);
  const fuelRatios = sorted.map((item) => parseFloat(item.fuelRatio));
  const newEnergyRatios = sorted.map((item) => parseFloat(item.newEnergyRatio));

  const option = {
    backgroundColor: "transparent",
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
      backgroundColor: "rgba(26, 26, 30, 0.95)",
      borderColor: "#2A2A2E",
      textStyle: { color: "#EDEDED" },
      formatter: function (params) {
        let result = `${params[0].name}<br/>`;
        params.forEach((item) => {
          result += `${item.marker}${item.seriesName}: ${item.value.toFixed(1)}%<br/>`;
        });
        return result;
      },
    },
    legend: {
      data: ["燃油占比", "新能源占比"],
      textStyle: { color: "#9AA0A6" },
      top: 10,
    },
    grid: {
      left: "3%",
      right: "4%",
      bottom: "3%",
      containLabel: true,
    },
    xAxis: {
      type: "value",
      max: 100,
      axisLine: { lineStyle: { color: "#2A2A2E" } },
      axisLabel: { color: "#9AA0A6", formatter: "{value}%" },
      splitLine: { lineStyle: { color: "#2A2A2E" } },
    },
    yAxis: {
      type: "category",
      data: categories,
      axisLine: { lineStyle: { color: "#2A2A2E" } },
      axisLabel: { color: "#E2E8F0" },
    },
    series: [
      {
        name: "燃油占比",
        type: "bar",
        stack: "ratio",
        data: fuelRatios,
        itemStyle: { color: COLOR_FUEL },
        label: {
          show: true,
          formatter: (params) => (params.value > 0 ? `${params.value.toFixed(1)}%` : ""),
          color: "#0F172A",
          fontSize: 11,
        },
      },
      {
        name: "新能源占比",
        type: "bar",
        stack: "ratio",
        data: newEnergyRatios,
        itemStyle: { color: COLOR_NEW_ENERGY },
        label: {
          show: true,
          formatter: (params) => (params.value > 0 ? `${params.value.toFixed(1)}%` : ""),
          color: "#0F172A",
          fontSize: 11,
        },
      },
    ],
  };

  chart.setOption(option);
  window.addEventListener("resize", () => chart.resize());
}

function initChart5() {
  const data = getFilteredData();
  const chart = prepareChart("chart5");
  if (!chart) {
    return;
  }

  const pieData = data
    .filter((item) => item.newEnergy > 0)
    .map((item) => ({ name: item.vehicle, value: item.newEnergy }))
    .sort((a, b) => b.value - a.value);

  if (pieData.length === 0) {
    chart.setOption({
      backgroundColor: "transparent",
      title: {
        text: "暂无新能源保费数据",
        left: "center",
        top: "middle",
        textStyle: { color: "#94A3B8", fontSize: 16 },
      },
    });
    window.addEventListener("resize", () => chart.resize());
    return;
  }

  const option = {
    backgroundColor: "transparent",
    tooltip: {
      trigger: "item",
      backgroundColor: "rgba(26, 26, 30, 0.95)",
      borderColor: "#2A2A2E",
      textStyle: { color: "#EDEDED" },
      formatter: ({ name, value, percent }) =>
        `${name}<br/>新能源保费: ${value.toLocaleString()} 万元<br/>占比: ${percent}%`,
    },
    legend: {
      orient: "vertical",
      left: "left",
      textStyle: { color: "#9AA0A6" },
      top: "middle",
    },
    series: [
      {
        type: "pie",
        radius: ["42%", "72%"],
        center: ["62%", "50%"],
        data: pieData,
        color: ["#8fd3a5", "#6ecb8d", "#52b375", "#3e9e63", "#2f8559", "#1f6f49"],
        label: {
          show: true,
          formatter: "{b}\n{d}%",
          color: "#F8FAFC",
          fontSize: 12,
        },
        labelLine: { lineStyle: { color: "#9AA0A6" } },
        itemStyle: {
          borderRadius: 10,
          borderColor: "#0B1120",
          borderWidth: 2,
        },
      },
    ],
  };

  chart.setOption(option);
  window.addEventListener("resize", () => chart.resize());
}

function initChart6() {
  const data = getFilteredData();
  const chart = prepareChart("chart6");
  if (!chart) {
    return;
  }

  const grandTotal = data.reduce((sum, item) => sum + item.total, 0);
  const fuelTotal = data.reduce((sum, item) => sum + item.fuel, 0);
  const newEnergyTotal = data.reduce((sum, item) => sum + item.newEnergy, 0);

  const buildChildren = (key, total) =>
    data
      .filter((item) => item[key] > 0)
      .sort((a, b) => b[key] - a[key])
      .map((item) => ({
        name: item.vehicle,
        value: item[key],
        ratio: total > 0 ? (item[key] / total) * 100 : 0,
      }));

  const fuelChildren = buildChildren("fuel", fuelTotal);
  const newEnergyChildren = buildChildren("newEnergy", newEnergyTotal);

  if (fuelChildren.length === 0 && newEnergyChildren.length === 0) {
    chart.setOption({
      backgroundColor: "transparent",
      title: {
        text: "暂无保费数据",
        left: "center",
        top: "middle",
        textStyle: { color: "#9AA0A6", fontSize: 16 },
      },
    });
    window.addEventListener("resize", () => chart.resize());
    return;
  }

  const sunburstData = [];
  if (fuelChildren.length > 0) {
    sunburstData.push({
      name: "燃油",
      value: fuelTotal,
      ratio: grandTotal > 0 ? (fuelTotal / grandTotal) * 100 : 0,
      itemStyle: { color: COLOR_FUEL },
      children: fuelChildren.map((item) => ({
        ...item,
        itemStyle: { color: COLOR_FUEL },
      })),
    });
  }
  if (newEnergyChildren.length > 0) {
    sunburstData.push({
      name: "新能源",
      value: newEnergyTotal,
      ratio: grandTotal > 0 ? (newEnergyTotal / grandTotal) * 100 : 0,
      itemStyle: { color: COLOR_NEW_ENERGY },
      children: newEnergyChildren.map((item) => ({
        ...item,
        itemStyle: { color: COLOR_NEW_ENERGY },
      })),
    });
  }

  const option = {
    backgroundColor: "transparent",
    tooltip: {
      trigger: "item",
      backgroundColor: "rgba(26, 26, 30, 0.95)",
      borderColor: "#2A2A2E",
      textStyle: { color: "#EDEDED" },
      formatter: function (params) {
        const ratio = params.data.ratio ?? ((params.value / grandTotal) * 100 || 0);
        return `${params.name}<br/>保费: ${params.value.toLocaleString()} 万元<br/>占比: ${ratio.toFixed(1)}%`;
      },
    },
    series: [
      {
        type: "sunburst",
        data: sunburstData,
        radius: [0, "90%"],
        label: {
          rotate: "radial",
          color: "#E2E8F0",
          fontSize: 12,
          fontWeight: "500",
          formatter: "{b}",
        },
        itemStyle: {
          borderRadius: 6,
          borderWidth: 1,
          borderColor: "#151826",
        },
        levels: [
          {},
          {
            r0: "20%",
            r: "55%",
            label: { rotate: 0, fontSize: 14, fontWeight: "600", formatter: "{b}" },
          },
          {
            r0: "55%",
            r: "88%",
            label: {
              fontSize: 13,
              fontWeight: "500",
              color: "#E2E8F0",
              distance: 4,
              position: "outside",
              formatter: "{b}",
            },
          },
        ],
      },
    ],
  };

  chart.setOption(option);
  window.addEventListener("resize", () => chart.resize());
}

function initChart7() {
  const data = getFilteredData();
  const chart = prepareChart("chart7");
  if (!chart) {
    return;
  }

  const totalSum = data.reduce((sum, item) => sum + item.total, 0);
  const categories = ["起点"];
  const values = [totalSum];

  let currentSum = totalSum;
  const fuelSteps = data
    .filter((item) => item.fuel > 0)
    .sort((a, b) => b.fuel - a.fuel);
  fuelSteps.forEach((item) => {
    categories.push(`${item.vehicle}(燃油)`);
    values.push(-item.fuel);
    currentSum -= item.fuel;
  });

  const newEnergySteps = data
    .filter((item) => item.newEnergy > 0)
    .sort((a, b) => b.newEnergy - a.newEnergy);
  newEnergySteps.forEach((item) => {
    categories.push(`${item.vehicle}(新能源)`);
    values.push(-item.newEnergy);
    currentSum -= item.newEnergy;
  });

  categories.push("终点");
  values.push(Math.max(0, currentSum));

  const option = {
    backgroundColor: "transparent",
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
      backgroundColor: "rgba(26, 26, 30, 0.95)",
      borderColor: "#2A2A2E",
      textStyle: { color: "#EDEDED" },
      formatter: function (params) {
        const value = Math.abs(params[0].value);
        return `${params[0].name}<br/>金额: ${value.toLocaleString()} 万元`;
      },
    },
    grid: {
      left: "3%",
      right: "4%",
      bottom: "5%",
      containLabel: true,
    },
    xAxis: {
      type: "category",
      data: categories,
      axisLine: { lineStyle: { color: "#2A2A2E" } },
      axisLabel: {
        color: "#9AA0A6",
        rotate: 30,
        fontSize: 10,
      },
    },
    yAxis: {
      type: "value",
      name: "保费(万元)",
      nameTextStyle: { color: "#9AA0A6" },
      axisLine: { lineStyle: { color: "#2A2A2E" } },
      axisLabel: { color: "#9AA0A6" },
      splitLine: { lineStyle: { color: "#2A2A2E" } },
    },
    series: [
      {
        type: "bar",
        stack: "total",
        data: values.map((val, idx) => {
          const name = categories[idx];
          let color = COLOR_TOTAL;
          if (name.includes("燃油")) {
            color = COLOR_FUEL;
          } else if (name.includes("新能源")) {
            color = COLOR_NEW_ENERGY;
          }
          return {
            value: val,
            itemStyle: { color },
          };
        }),
        label: {
          show: true,
          position: "top",
          formatter: (params) => Math.abs(params.value).toLocaleString(),
          color: "#EDEDED",
          fontSize: 10,
        },
      },
    ],
  };

  chart.setOption(option);
  window.addEventListener("resize", () => chart.resize());
}

function initChart8() {
  const data = getFilteredData();
  const chart = prepareChart("chart8");
  if (!chart) {
    return;
  }

  const categories = data.map((item) => item.vehicle);
  const newEnergyPremium = data.map((item) => item.newEnergy);
  const newEnergyRatio = data.map((item) => parseFloat(item.newEnergyRatio));

  const option = {
    backgroundColor: "transparent",
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "cross" },
      backgroundColor: "rgba(26, 26, 30, 0.95)",
      borderColor: "#2A2A2E",
      textStyle: { color: "#EDEDED" },
      formatter: function (params) {
        let result = `${params[0].name}<br/>`;
        params.forEach((item) => {
          if (item.seriesName === "新能源保费") {
            result += `${item.marker}${item.seriesName}: ${item.value.toLocaleString()} 万元<br/>`;
          } else {
            result += `${item.marker}${item.seriesName}: ${item.value.toFixed(1)}%<br/>`;
          }
        });
        return result;
      },
    },
    legend: {
      data: ["新能源保费", "新能源占比"],
      textStyle: { color: "#9AA0A6" },
      top: 10,
    },
    grid: {
      left: "3%",
      right: "4%",
      bottom: "3%",
      containLabel: true,
    },
    xAxis: {
      type: "category",
      data: categories,
      axisLine: { lineStyle: { color: "#2A2A2E" } },
      axisLabel: { color: "#9AA0A6", rotate: 20 },
    },
    yAxis: [
      {
        type: "value",
        name: "保费(万元)",
        nameTextStyle: { color: "#9AA0A6" },
        axisLine: { lineStyle: { color: "#2A2A2E" } },
        axisLabel: { color: "#9AA0A6" },
        splitLine: { lineStyle: { color: "#2A2A2E" } },
      },
      {
        type: "value",
        name: "占比(%)",
        nameTextStyle: { color: "#9AA0A6" },
        max: 100,
        axisLine: { lineStyle: { color: "#2A2A2E" } },
        axisLabel: { color: "#9AA0A6", formatter: "{value}%" },
        splitLine: { show: false },
      },
    ],
    series: [
      {
        name: "新能源保费",
        type: "bar",
        data: newEnergyPremium,
        itemStyle: { color: COLOR_NEW_ENERGY },
        label: {
          show: true,
          position: "top",
          formatter: (params) => (params.value > 0 ? params.value.toLocaleString() : ""),
          color: "#EDEDED",
          fontSize: 10,
        },
      },
      {
        name: "新能源占比",
        type: "line",
        yAxisIndex: 1,
        data: newEnergyRatio,
        itemStyle: { color: COLOR_NEW_ENERGY },
        lineStyle: { color: COLOR_NEW_ENERGY, width: 3 },
        symbol: "circle",
        symbolSize: 8,
        label: {
          show: true,
          formatter: (params) => (params.value > 0 ? `${params.value.toFixed(1)}%` : ""),
          color: COLOR_NEW_ENERGY,
          fontSize: 10,
        },
      },
    ],
  };

  chart.setOption(option);
  window.addEventListener("resize", () => chart.resize());
}

const chartInitializers = [
  initChart1,
  initChart2,
  initChart4,
  initChart5,
  initChart6,
  initChart7,
  initChart8,
];

export function refreshAllCharts() {
  chartInitializers.forEach((init) => init());
}

export {
  initChart1,
  initChart2,
  initChart4,
  initChart5,
  initChart6,
  initChart7,
  initChart8,
};
