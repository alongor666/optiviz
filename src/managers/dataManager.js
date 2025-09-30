import {
  getProcessedData,
  getRawData,
  replaceAllData,
  deleteRecord,
} from "../store/dataStore.js";
import { refreshAllCharts } from "../charts/index.js";

let xlsxLoader;

function loadXlsx() {
  if (!xlsxLoader) {
    xlsxLoader = import("xlsx");
  }
  return xlsxLoader;
}

export function refreshDataList() {
  const container = document.getElementById("dataListContainer");
  if (!container) return;

  const dataset = getRawData();
  const summaryCard = document.getElementById("dataSummaryCard");

  const total = dataset.reduce((sum, item) => sum + (item.total || 0), 0);
  const fuelTotal = dataset.reduce((sum, item) => sum + (item.fuel || 0), 0);
  const newEnergyTotal = dataset.reduce(
    (sum, item) => sum + (item.newEnergy || 0),
    0,
  );

  if (summaryCard) {
    const newEnergyRatio = total > 0 ? ((newEnergyTotal / total) * 100).toFixed(1) : "0.0";
    summaryCard.innerHTML = `
      <div class="summary-header">
        <span class="summary-title">车险保费合计</span>
        <span class="summary-value"><span>${total.toLocaleString()}</span><small>万元</small></span>
      </div>
      <div class="ratio-pill-group">
        <div class="ratio-pill">
          <span>燃油保费</span>
          <strong>${fuelTotal.toLocaleString()} 万元</strong>
        </div>
        <div class="ratio-pill energy">
          <span>新能源保费</span>
          <strong>${newEnergyTotal.toLocaleString()} 万元</strong>
        </div>
        <div class="ratio-pill">
          <span>新能源占比</span>
          <strong>${newEnergyRatio}%</strong>
        </div>
      </div>
    `;
  }

  container.innerHTML = "";
  const sortedData = [...dataset].sort((a, b) => (b.total || 0) - (a.total || 0));

  sortedData.forEach((item) => {
    const originalIndex = dataset.indexOf(item);
    const row = document.createElement("div");
    row.className = "data-list-item";
    row.innerHTML = `
    <div>${item.vehicle}</div>
    <div>${item.agency || "--"}</div>
    <div>${item.total.toLocaleString()}</div>
    <div>${item.fuel.toLocaleString()}</div>
    <div>${item.newEnergy.toLocaleString()}</div>
    <div class="item-actions">
<button class="btn-edit" onclick="startEdit(${originalIndex})">编辑</button>
<button class="btn-delete" onclick="deleteData(${originalIndex})">删除</button>
    </div>
`;
    container.appendChild(row);
  });
}

export function resetAddForm() {
  const form = document.getElementById("addDataForm");
  if (form) {
    form.reset();
  }
  clearFormErrors("add");
  const message = document.getElementById("addFormMessage");
  if (message) {
    message.textContent = "";
  }

  const fuelInput = document.getElementById("addFuel");
  const newEnergyInput = document.getElementById("addNewEnergy");
  const totalInput = document.getElementById("addTotal");
  const agencySelect = document.getElementById("addAgency");
  if (fuelInput) fuelInput.value = "";
  if (newEnergyInput) newEnergyInput.value = "";
  if (totalInput) totalInput.value = "0";
  if (agencySelect) agencySelect.value = "分公司";

  updateAddSummary();
}

export function switchInputMode() {
  // 兼容旧实现，保持外部调用不报错
  updateAddSummary();
}

export function updateAddSummary() {
  const fuel = parseFloat(document.getElementById("addFuel")?.value || "0");
  const newEnergy =
    parseFloat(document.getElementById("addNewEnergy")?.value || "0");
  const total = fuel + newEnergy;

  const totalField = document.getElementById("addTotal");
  if (totalField) {
    totalField.value = total.toFixed(0);
  }

  const totalDisplay = document.getElementById("addTotalDisplay");
  if (totalDisplay) {
    totalDisplay.textContent = total.toLocaleString();
  }

  const fuelRatio = total > 0 ? ((fuel / total) * 100).toFixed(1) : "0.0";
  const newEnergyRatio =
    total > 0 ? ((newEnergy / total) * 100).toFixed(1) : "0.0";

  const fuelRatioSpan = document.getElementById("addFuelRatio");
  const newEnergyRatioSpan = document.getElementById("addNewEnergyRatio");
  if (fuelRatioSpan) fuelRatioSpan.textContent = `${fuelRatio}%`;
  if (newEnergyRatioSpan) newEnergyRatioSpan.textContent = `${newEnergyRatio}%`;
}

export function resetCalculatedValues() {
  updateAddSummary();
}

export function updateEditSummary() {
  const fuel = parseFloat(document.getElementById("editFuel")?.value || "0");
  const newEnergy =
    parseFloat(document.getElementById("editNewEnergy")?.value || "0");
  const total = fuel + newEnergy;

  const totalInput = document.getElementById("editTotal");
  if (totalInput) {
    totalInput.value = total.toFixed(0);
  }

  const totalDisplay = document.getElementById("editTotalDisplay");
  if (totalDisplay) {
    totalDisplay.textContent = total.toLocaleString();
  }

  const fuelRatio = total > 0 ? ((fuel / total) * 100).toFixed(1) : "0.0";
  const newEnergyRatio =
    total > 0 ? ((newEnergy / total) * 100).toFixed(1) : "0.0";

  const fuelRatioSpan = document.getElementById("editFuelRatio");
  const newEnergyRatioSpan = document.getElementById("editNewEnergyRatio");
  if (fuelRatioSpan) fuelRatioSpan.textContent = `${fuelRatio}%`;
  if (newEnergyRatioSpan) newEnergyRatioSpan.textContent = `${newEnergyRatio}%`;
}

function clearFormErrors(prefix) {
  document
    .querySelectorAll(
      `#${prefix}DataForm .error-message, #${prefix}DataForm .warning-message`,
    )
    .forEach((elem) => {
      elem.textContent = "";
      elem.className = "error-message";
    });
}

export function validateForm(prefix) {
  let isValid = true;
  clearFormErrors(prefix);

  const vehicleField = document.getElementById(`${prefix}Vehicle`);
  const totalField = document.getElementById(`${prefix}Total`);
  const fuelField = document.getElementById(`${prefix}Fuel`);
  const newEnergyField = document.getElementById(`${prefix}NewEnergy`);
  const agencyField = document.getElementById(`${prefix}Agency`);

  const vehicle = vehicleField ? vehicleField.value.trim() : "";
  let total = totalField ? parseFloat(totalField.value) : NaN;
  const fuel = fuelField ? parseFloat(fuelField.value) || 0 : 0;
  const newEnergy = newEnergyField ? parseFloat(newEnergyField.value) || 0 : 0;
  const agency = agencyField ? agencyField.value : "";

  if (!Number.isFinite(total)) {
    total = fuel + newEnergy;
  }
  if (totalField) {
    totalField.value = total.toFixed(0);
  }

  if (!vehicle) {
    showFieldError(`${prefix}VehicleError`, "请输入车型名称");
    isValid = false;
  } else if (vehicle.length < 2) {
    showFieldError(`${prefix}VehicleError`, "车型名称至少需要2个字符");
    isValid = false;
  } else if (vehicle.length > 50) {
    showFieldError(`${prefix}VehicleError`, "车型名称不能超过50个字符");
    isValid = false;
  } else if (
    prefix === "add" &&
    getRawData().some((item) => item.vehicle === vehicle)
  ) {
    showFieldError(`${prefix}VehicleError`, "该车型已存在，请使用不同的名称");
    isValid = false;
  }

  if (total < 0) {
    showFieldError(`${prefix}TotalError`, "总保费不能为负数");
    isValid = false;
  } else if (total > 1000000) {
    showFieldError(
      `${prefix}TotalError`,
      "总保费不能超过100万万元，请检查输入",
    );
    isValid = false;
  } else if (total > 0 && total < 1) {
    showFieldWarning(
      `${prefix}TotalError`,
      "总保费较小，请确认是否正确（单位：万元）",
    );
  }

  if (fuel < 0) {
    showFieldError(`${prefix}FuelError`, "燃油保费不能为负数");
    isValid = false;
  } else if (fuel > total && total > 0) {
    showFieldError(`${prefix}FuelError`, "燃油保费不能超过总保费");
    isValid = false;
  }

  if (newEnergy < 0) {
    showFieldError(`${prefix}NewEnergyError`, "新能源保费不能为负数");
    isValid = false;
  } else if (newEnergy > total && total > 0) {
    showFieldError(`${prefix}NewEnergyError`, "新能源保费不能超过总保费");
    isValid = false;
  }

  const calculatedTotal = fuel + newEnergy;
  if (Math.abs(total - calculatedTotal) > 0.01) {
    showFieldError(
      `${prefix}TotalError`,
      `总保费应等于燃油保费与新能源保费之和（当前计算值：${calculatedTotal.toFixed(0)}万元）`,
    );
    isValid = false;
  }

  if (!agency) {
    showFieldError(`${prefix}AgencyError`, "请选择所属机构");
    isValid = false;
  }

  if (isValid && total > 0) {
    const fuelRatio = (fuel / total) * 100;
    if (fuelRatio > 95) {
      showFieldInfo(
        `${prefix}FuelError`,
        "燃油占比接近 100%，请确认新能源数据是否录入",
      );
    }

    const newEnergyRatio = (newEnergy / total) * 100;
    if (newEnergyRatio > 95) {
      showFieldInfo(
        `${prefix}NewEnergyError`,
        "新能源占比较高，建议补充说明业务背景",
      );
    }
  }

  return isValid;
}

function showFieldError(fieldId, message) {
  const errorElement = document.getElementById(fieldId);
  if (!errorElement) return;
  errorElement.textContent = message;
  errorElement.className = "error-message";
}

function showFieldWarning(fieldId, message) {
  const errorElement = document.getElementById(fieldId);
  if (!errorElement) return;
  errorElement.textContent = message;
  errorElement.className = "warning-message";
}

function showFieldInfo(fieldId, message) {
  const errorElement = document.getElementById(fieldId);
  if (!errorElement) return;
  errorElement.textContent = message;
  errorElement.className = "info-message";
}

export function startEdit(index) {
  const dataset = getRawData();
  const item = dataset[index];
  if (!item) {
    showMessage("未找到对应数据", "error");
    return;
  }

  const editForm = document.getElementById("editDataForm");
  if (!editForm) return;

  document.getElementById("editIndex").value = index;
  document.getElementById("editVehicle").value = item.vehicle;
  document.getElementById("editTotal").value = item.total;
  document.getElementById("editFuel").value = item.fuel;
  document.getElementById("editNewEnergy").value = item.newEnergy;
  const editAgency = document.getElementById("editAgency");
  if (editAgency) {
    const targetValue = item.agency || "分公司";
    const exists = Array.from(editAgency.options).some(
      (option) => option.value === targetValue,
    );
    if (!exists) {
      editAgency.add(new Option(targetValue, targetValue));
    }
    editAgency.value = targetValue;
  }

  editForm.style.display = "block";
  clearFormErrors("edit");
  const message = document.getElementById("editFormMessage");
  if (message) message.textContent = "";
  updateEditSummary();
}

export function cancelEdit() {
  const editForm = document.getElementById("editDataForm");
  if (!editForm) return;
  editForm.style.display = "none";
  editForm.reset();
  clearFormErrors("edit");
  const message = document.getElementById("editFormMessage");
  if (message) message.textContent = "";
  const editAgency = document.getElementById("editAgency");
  if (editAgency) {
    editAgency.value = "分公司";
  }
  updateEditSummary();
}

export function deleteData(index) {
  if (!confirm("确定要删除这条数据吗？此操作不可撤销。")) {
    return;
  }

  deleteRecord(index);
  refreshDataList();
  refreshAllCharts();
  saveToLocalStorage(false);

  showMessage("数据删除成功！", "success");
}

export function exportToJSON() {
  const dataToExport = {
    exportDate: new Date().toISOString(),
    version: "1.0",
    data: getRawData().map((item) => ({ ...item })),
  };

  const dataStr = JSON.stringify(dataToExport, null, 2);
  const dataBlob = new Blob([dataStr], { type: "application/json" });

  const link = document.createElement("a");
  link.href = URL.createObjectURL(dataBlob);
  link.download = `保费数据_${new Date().toISOString().split("T")[0]}.json`;
  link.click();

  showMessage("数据已成功导出为JSON文件！", "success");
}

export function exportToCSV() {
  const headers = [
    "车型名称",
    "所属机构",
    "总保费(万元)",
    "燃油保费(万元)",
    "新能源保费(万元)",
    "新能源占比(%)",
    "燃油占比(%)",
  ];

  const csvContent = [
    headers.join(","),
    ...getProcessedData().map((item) =>
      [
        `"${item.vehicle}"`,
        `"${item.agency || ""}"`,
        item.total,
        item.fuel,
        item.newEnergy,
        item.newEnergyRatio,
        item.fuelRatio,
      ].join(","),
    ),
  ].join("\n");

  const BOM = "\uFEFF";
  const dataBlob = new Blob([BOM + csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const link = document.createElement("a");
  link.href = URL.createObjectURL(dataBlob);
  link.download = `保费数据_${new Date().toISOString().split("T")[0]}.csv`;
  link.click();

  showMessage("数据已成功导出为CSV文件！", "success");
}

export function downloadImportTemplate() {
  const template = {
    version: "1.0",
    data: [
      {
        vehicle: "示例车型",
        total: 1200,
        fuel: 800,
        newEnergy: 400,
        agency: "天府",
      },
    ],
  };

  const blob = new Blob([JSON.stringify(template, null, 2)], {
    type: "application/json",
  });

  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "premium-import-template.json";
  link.click();
  URL.revokeObjectURL(link.href);
}

export function downloadCsvTemplate() {
  const headers = ["vehicle", "total", "fuel", "newEnergy", "agency"];
  const row = ["示例车型", "1200", "800", "400", "天府"];
  const csvContent = `${headers.join(",")}\n${row.join(",")}`;
  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "premium-import-template.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}

function normalizeImportedRecords(payload) {
  const rows = Array.isArray(payload) ? payload : payload?.data;
  if (!rows || !Array.isArray(rows) || rows.length === 0) {
    throw new Error("未检测到有效的数据行");
  }

  const toNumber = (value) => {
    if (value === undefined || value === null || value === "") {
      return 0;
    }
    const cleaned = String(value).replace(/,/g, "").trim();
    return Number(cleaned);
  };

  return rows.map((item) => {
    const vehicle = String(item.vehicle ?? item.车型 ?? item["vehiclename"] ?? "").trim();
    const agency = String(item.agency ?? item.机构 ?? "").trim();
    const total = toNumber(item.total ?? item.总保费 ?? item["总额"] ?? 0);
    const fuel = toNumber(item.fuel ?? item.燃油 ?? item["燃油保费"] ?? 0);
    const newEnergy = toNumber(
      item.newEnergy ?? item.newenergy ?? item.新能源 ?? item["新能源保费"] ?? 0,
    );

    if (!vehicle) {
      throw new Error("存在未填写车型名称的数据行");
    }

     if (![total, fuel, newEnergy].every((val) => Number.isFinite(val))) {
       throw new Error(`${vehicle} 存在非数字的保费数据`);
     }

    const normalizedAgency = agency || "分公司";

    if (Math.abs(total - (fuel + newEnergy)) > 0.01) {
      throw new Error(
        `${vehicle} 的总保费与能源保费之和不一致（总保费: ${total}, 燃油+新能源: ${fuel + newEnergy}）`,
      );
    }

    return {
      vehicle,
      total,
      fuel,
      newEnergy,
      agency: normalizedAgency,
    };
  });
}

function parseCsv(text) {
  const sanitized = text.replace(/^\uFEFF/, "");
  const lines = sanitized
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length <= 1) {
    return [];
  }

  const headers = lines[0]
    .split(",")
    .map((h) => h.replace(/^"|"$/g, "").trim().toLowerCase());

  const records = [];
  for (let i = 1; i < lines.length; i += 1) {
    const values = lines[i].split(",").map((value) => value.replace(/^"|"$/g, "").trim());
    const record = {};
    headers.forEach((header, idx) => {
      record[header] = values[idx];
    });
    records.push(record);
  }

  return records;
}

export function importFromJSON(event) {
  const file = event.target.files[0];
  if (!file) return;

  const extension = file.name.split(".").pop()?.toLowerCase();

  const handleRecords = (records) => {
    try {
      const normalized = normalizeImportedRecords(records);
      if (
        confirm(
          `将导入 ${normalized.length} 条数据，这将替换当前所有数据。确定继续吗？`,
        )
      ) {
        replaceAllData(normalized);
        refreshDataList();
        refreshAllCharts();
        saveToLocalStorage(false);

        const importMessage = document.getElementById("importMessage");
        if (importMessage) {
          importMessage.textContent = `成功导入 ${normalized.length} 条数据！`;
          setTimeout(() => {
            importMessage.textContent = "";
          }, 3000);
        }
      }
    } catch (error) {
      alert(`导入失败: ${error.message}`);
    } finally {
      event.target.value = "";
    }
  };

  if (extension === "json") {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const payload = JSON.parse(e.target.result);
        handleRecords(payload);
      } catch (error) {
        alert(`JSON 解析失败: ${error.message}`);
        event.target.value = "";
      }
    };
    reader.readAsText(file, "utf-8");
    return;
  }

  if (extension === "csv") {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const rows = parseCsv(e.target.result);
        handleRecords(rows);
      } catch (error) {
        alert(`CSV 解析失败: ${error.message}`);
        event.target.value = "";
      }
    };
    reader.readAsText(file, "utf-8");
    return;
  }

  if (extension === "xls" || extension === "xlsx") {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const XLSX = await loadXlsx();
        const workbook = XLSX.read(e.target.result, { type: "array" });
        const firstSheet = workbook.SheetNames[0];
        const sheet = workbook.Sheets[firstSheet];
        const json = XLSX.utils.sheet_to_json(sheet, { defval: "" });
        handleRecords(json);
      } catch (error) {
        alert(`Excel 解析失败: ${error.message}`);
        event.target.value = "";
      }
    };
    reader.readAsArrayBuffer(file);
    return;
  }

  alert("不支持的文件格式，请选择 JSON、CSV、XLS 或 XLSX 文件。");
  event.target.value = "";
}

export function saveToLocalStorage(showToast = true) {
  try {
    const dataToSave = {
      saveDate: new Date().toISOString(),
      version: "1.0",
      data: getRawData().map((item) => ({ ...item })),
    };

    localStorage.setItem("premiumPlanningData", JSON.stringify(dataToSave));
    if (showToast) {
      const storageMessage = document.getElementById("storageMessage");
      if (storageMessage) {
        storageMessage.textContent = "数据已保存到本地存储！";
        setTimeout(() => {
          storageMessage.textContent = "";
        }, 3000);
      }
    }
  } catch (error) {
    alert(`保存失败: ${error.message}`);
  }
}

export function loadFromLocalStorage() {
  try {
    const savedData = localStorage.getItem("premiumPlanningData");
    if (!savedData) {
      alert("未找到本地保存的数据");
      return;
    }

    const parsedData = JSON.parse(savedData);
    if (!parsedData.data || !Array.isArray(parsedData.data)) {
      throw new Error("本地数据格式无效");
    }

    if (
      confirm(
        `找到本地保存的数据（${parsedData.data.length} 条），确定要恢复吗？这将替换当前所有数据。`,
      )
    ) {
      const normalized = normalizeImportedRecords(parsedData.data);
      replaceAllData(normalized);
      refreshDataList();
      refreshAllCharts();
      saveToLocalStorage(false);

      const storageMessage = document.getElementById("storageMessage");
      if (storageMessage) {
        storageMessage.textContent = `成功恢复 ${parsedData.data.length} 条数据！`;
        setTimeout(() => {
          storageMessage.textContent = "";
        }, 3000);
      }
    }
  } catch (error) {
    alert(`恢复失败: ${error.message}`);
  }
}

export function clearLocalStorage() {
  if (!confirm("确定要清除本地存储的数据吗？此操作不可撤销。")) {
    return;
  }

  localStorage.removeItem("premiumPlanningData");
  const storageMessage = document.getElementById("storageMessage");
  if (storageMessage) {
    storageMessage.textContent = "本地存储数据已清除！";
    setTimeout(() => {
      storageMessage.textContent = "";
    }, 3000);
  }
}

export function showMessage(message, type = "success") {
  const messageDiv = document.createElement("div");
  messageDiv.className =
    type === "success" ? "success-message" : "error-message";
  messageDiv.textContent = message;
  messageDiv.style.position = "fixed";
  messageDiv.style.top = "20px";
  messageDiv.style.right = "20px";
  messageDiv.style.background = type === "success" ? "#22C55E" : "#EF4444";
  messageDiv.style.color = "#FFFFFF";
  messageDiv.style.padding = "10px 20px";
  messageDiv.style.borderRadius = "8px";
  messageDiv.style.zIndex = "1001";
  document.body.appendChild(messageDiv);

  setTimeout(() => {
    if (document.body.contains(messageDiv)) {
      document.body.removeChild(messageDiv);
    }
  }, 3000);
}

export function initEditFormCalculation() {
  const editTotalInput = document.getElementById("editTotal");
  const editFuelInput = document.getElementById("editFuel");
  const editNewEnergyInput = document.getElementById("editNewEnergy");

  if (!(editTotalInput && editFuelInput && editNewEnergyInput)) {
    return;
  }

  updateEditSummary();
}
