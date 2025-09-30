import {
  addRecord,
  getFilteredData,
  resetFilterState,
  toggleEnergyFilter,
  toggleVehicleFilter,
  toggleAgencyFilter,
  updateRecord,
} from "./store/dataStore.js";
import { refreshAllCharts } from "./charts/index.js";
import {
  refreshDataList,
  resetAddForm,
  switchInputMode,
  validateForm,
  startEdit,
  cancelEdit,
  deleteData,
  exportToJSON,
  exportToCSV,
  importFromJSON,
  saveToLocalStorage,
  loadFromLocalStorage,
  clearLocalStorage,
  initEditFormCalculation,
  updateAddSummary,
  updateEditSummary,
  downloadImportTemplate,
  downloadCsvTemplate,
} from "./managers/dataManager.js";

let html2canvasLoader;

function ensureHtml2Canvas() {
  if (!html2canvasLoader) {
    html2canvasLoader = import("html2canvas").then((module) => module.default);
  }
  return html2canvasLoader;
}

// 筛选按钮事件
document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", function () {
    const type = this.dataset.type;
    const value = this.dataset.value;

    if (type === "vehicle") {
      const isActive = toggleVehicleFilter(value);
      this.classList.toggle("active", isActive);
    } else if (type === "energy") {
      const isActive = toggleEnergyFilter(value);
      this.classList.toggle("active", isActive);
    } else if (type === "agency") {
      const isActive = toggleAgencyFilter(value);
      this.classList.toggle("active", isActive);
    }

    refreshAllCharts();
  });
});

// 重置筛选
function resetFilters() {
  resetFilterState();
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.classList.remove("active");
  });
  refreshAllCharts();
}

// 切换数据视图
function toggleDataView(chartId) {
  const chartContainer = document.getElementById(chartId);
  const dataContainer = document.getElementById(chartId + "-data");

  if (dataContainer.style.display === "none" || !dataContainer.style.display) {
    chartContainer.style.display = "none";
    dataContainer.style.display = "block";
    generateDataTable(chartId);
  } else {
    chartContainer.style.display = "block";
    dataContainer.style.display = "none";
  }
}

// 生成数据表
function generateDataTable(chartId) {
  const data = getFilteredData();
  const dataContainer = document.getElementById(chartId + "-data");

  let html =
    "<table><thead><tr><th>车型</th><th>总保费(万元)</th><th>燃油(万元)</th><th>新能源(万元)</th><th>新能源占比(%)</th></tr></thead><tbody>";

  data.forEach((item) => {
    html += `<tr>
    <td>${item.vehicle}</td>
    <td>${item.total.toLocaleString()}</td>
    <td>${item.fuel.toLocaleString()}</td>
    <td>${item.newEnergy.toLocaleString()}</td>
    <td>${item.newEnergyRatio}%</td>
</tr>`;
  });

  html += "</tbody></table>";
  dataContainer.innerHTML = html;
}

// 下载图表
async function downloadChart(chartId) {
  const element = document.getElementById(chartId);
  if (!element) {
    console.error("图表元素未找到:", chartId);
    return;
  }

  try {
    const html2canvas = await ensureHtml2Canvas();
    const canvas = await html2canvas(element, {
      backgroundColor: "#1A1A1E",
      scale: 2,
    });
    const link = document.createElement("a");
    link.download = `${chartId}.png`;
    link.href = canvas.toDataURL();
    link.click();
  } catch (error) {
    console.error("下载图表失败:", error);
    alert("下载失败，请重试");
  }
}

// 数据管理相关功能

/**
 * 打开数据管理模态框
 */
function openDataManager() {
  document.getElementById("dataManagerModal").style.display = "block";
  refreshDataList();
}

/**
 * 关闭数据管理模态框
 */
function closeDataManager() {
  document.getElementById("dataManagerModal").style.display = "none";
  resetAddForm();
  cancelEdit();
}

/**
 * 切换标签页
 * @param {string} tabName - 标签页名称
 */
function switchTab(evt, tabName) {
  // 移除所有活动状态
  document
    .querySelectorAll(".tab-btn")
    .forEach((btn) => btn.classList.remove("active"));
  document
    .querySelectorAll(".tab-content")
    .forEach((content) => content.classList.remove("active"));

  // 激活选中的标签页
  if (evt && evt.currentTarget) {
    evt.currentTarget.classList.add("active");
  }
  const targetTab = document.getElementById(`${tabName}Tab`);
  if (targetTab) {
    targetTab.classList.add("active");
  }

  if (tabName === "edit") {
    refreshDataList();
  }
}

/**
 * 刷新数据列表显示
 */
// 新增数据表单提交事件
document.getElementById("addDataForm").addEventListener("submit", function (e) {
  e.preventDefault();

  if (!validateForm("add")) {
    return;
  }

  const vehicle = document.getElementById("addVehicle").value.trim();
  const total = parseFloat(document.getElementById("addTotal").value) || 0;
  const fuel = parseFloat(document.getElementById("addFuel").value) || 0;
  const newEnergy =
    parseFloat(document.getElementById("addNewEnergy").value) || 0;
  const agency = document.getElementById("addAgency").value;

  // 添加新数据
  addRecord({ vehicle, total, fuel, newEnergy, agency });
  refreshDataList();
  refreshAllCharts();
  saveToLocalStorage(false);

  // 显示成功消息并重置表单
  document.getElementById("addFormMessage").textContent = "数据添加成功！";
  setTimeout(() => {
    resetAddForm();
  }, 2000);
});

// 编辑数据表单提交事件
document
  .getElementById("editDataForm")
  .addEventListener("submit", function (e) {
    e.preventDefault();

    if (!validateForm("edit")) {
      return;
    }

    const index = parseInt(document.getElementById("editIndex").value);
    const vehicle = document.getElementById("editVehicle").value.trim();
    const total = parseFloat(document.getElementById("editTotal").value) || 0;
    const fuel = parseFloat(document.getElementById("editFuel").value) || 0;
    const newEnergy =
      parseFloat(document.getElementById("editNewEnergy").value) || 0;
    const agency = document.getElementById("editAgency").value;

    // 更新数据
    updateRecord(index, { vehicle, total, fuel, newEnergy, agency });
    refreshDataList();
    refreshAllCharts();
    saveToLocalStorage(false);

    // 显示成功消息并取消编辑
    document.getElementById("editFormMessage").textContent = "数据修改成功！";
    setTimeout(() => {
      cancelEdit();
    }, 2000);
  });

// 点击模态框背景关闭
const dataManagerModal = document.getElementById("dataManagerModal");
if (dataManagerModal) {
  dataManagerModal.addEventListener("click", function (e) {
    if (e.target === this) {
      closeDataManager();
    }
  });
}

// 页面加载完成后初始化
document.addEventListener("DOMContentLoaded", function () {
  refreshAllCharts();
  switchInputMode();
  initEditFormCalculation();
});

Object.assign(window, {
  resetFilters,
  toggleDataView,
  downloadChart,
  openDataManager,
  closeDataManager,
  switchTab,
  refreshDataList,
  resetAddForm,
  switchInputMode,
  updateAddSummary,
  cancelEdit,
  startEdit,
  deleteData,
  exportToJSON,
  exportToCSV,
  importFromJSON,
  saveToLocalStorage,
  loadFromLocalStorage,
  clearLocalStorage,
  updateEditSummary,
  downloadImportTemplate,
  downloadCsvTemplate,
});
