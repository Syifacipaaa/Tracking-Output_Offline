document.getElementById("hpcTable").style.tableLayout = "auto";
document.addEventListener("DOMContentLoaded", () => {
  const tableHeader = document.getElementById("tableHeader");
  const outputTable = document.getElementById("outputTable");
  const shiftSelect = document.getElementById("shiftSelect");
  const overtimeSelect = document.getElementById("overtimeSelect");
  const addRowBtn = document.getElementById("addRowBtn");
  addRowBtn.addEventListener("click", addRow);


  const modelOptions = ['Questar', 'Galaxy 6', 'VL Court base', 'Grand Court OOS', 'Sprititain 2000'];

  function getHours(shift, overtime) {
    let hours = [];
    if (shift === "1") {
      hours = ["07.00 - 08.00","08.00 - 09.00","09.00 - 10.00","10.00 - 11.00","11.00 - 12.00","13.00 - 14.00","14.00 - 15.00","15.00 - 16.00"];
      for (let i = 0; i < overtime; i++) {
        const next = 16 + i;
        hours.push(`${next}.00 - ${next+1}.00`);
      }
    } else {
      hours = ["21.30 - 22.30","22.30 - 23.30","23.30 - 00.30","00.30 - 01.30","01.30 - 02.30","02.30 - 03.30","04.30 - 05.30","05.30 - 06.30"];
      for (let i = 0; i < overtime; i++) {
        const next = (5+i)%24;
        hours.push(`${next}.00 - ${(next+1)%24}.00`);
      }
    }
    return hours;
  }

  function generateHeader() {
    const hours = getHours(shiftSelect.value, Number(overtimeSelect.value));

    let headerHTML = `
      <tr>
        <th rowspan="2">No</th>
        <th rowspan="2">Operator / Line</th>
        <th rowspan="2">Model</th>`;

    hours.forEach(h => {
      headerHTML += `<th colspan="2" class="text-center">${h}</th>`;
    });

    headerHTML += `
        <th rowspan="2">Total Output OK</th>
        <th rowspan="2">Total Defect</th>
        <th rowspan="2">RFT (%)</th>
      </tr><tr>`;

    hours.forEach(() => {
      headerHTML += `<th>OK</th><th>Defect</th>`;
    });

    headerHTML += "</tr>";

    tableHeader.innerHTML = headerHTML;
  }

  function addRow() {
  const hours = getHours(shiftSelect.value, Number(overtimeSelect.value));

  // pastikan tableBody ada
  const tableBody = document.getElementById("outputTable");
  if (!tableBody) {
    console.error("outputTable tidak ditemukan!");
    return;
  }

  // hitung jumlah baris saat ini
  const rowNum = tableBody.querySelectorAll("tr").length + 1;

  const row = document.createElement("tr");

  let cells = `
    <td>${rowNum}</td>
    <td><input type="text" class="operator w-full p-1 border rounded"></td>

    <td>
      <select class="model-select w-full p-1 border rounded">
        <option value="">Pilih Model</option>
        ${modelOptions.map(m => `<option value="${m}">${m}</option>`).join("")}
      </select>
    </td>
  `;

  // buat kolom OK & Defect untuk setiap jam
  hours.forEach(() => {
    cells += `
      <td><input type="number" class="output-ok w-16 border rounded text-center" value="0"></td>
      <td><input type="number" class="defect w-16 border rounded text-center" value="0"></td>
    `;
  });

  // total & rft
  cells += `
    <td class="total-output font-semibold text-center">0</td>
    <td class="total-defect font-semibold text-center">0</td>
    <td class="rft-cell font-semibold text-center">0%</td>
  `;

  row.innerHTML = cells;
  tableBody.appendChild(row);

  // aktifkan perhitungan otomatis
  row.querySelectorAll("input").forEach(input =>
    input.addEventListener("input", updateTotals)
  );

  updateTotals();
}

  function updateTotals() {
    let grandOutput = 0;
    let grandDefect = 0;

    outputTable.querySelectorAll("tr").forEach(row => {
      let totalOutput = 0;
      let totalDefect = 0;

      row.querySelectorAll(".output-ok").forEach(i => totalOutput += Number(i.value));
      row.querySelectorAll(".defect").forEach(i => totalDefect += Number(i.value));

      row.querySelector(".total-output").textContent = totalOutput;
      row.querySelector(".total-defect").textContent = totalDefect;

      const rft = totalOutput + totalDefect > 0
        ? ((totalOutput / (totalOutput + totalDefect)) * 100).toFixed(2)
        : 0;

      row.querySelector(".rft-cell").textContent = rft + "%";

      grandOutput += totalOutput;
      grandDefect += totalDefect;
    });

    const totalRft = grandOutput + grandDefect > 0
      ? ((grandOutput / (grandOutput + grandDefect)) * 100).toFixed(2)
      : 0;

    document.getElementById("sumOk").textContent = grandOutput;
    document.getElementById("sumDefect").textContent = grandDefect;
    document.getElementById("sumRft").textContent = totalRft + "%";
  }

  function downloadCSV() {
    const rows = [];
    const headers = Array.from(document.querySelectorAll("thead th")).map(th => th.textContent);
    rows.push(headers.join(","));

    outputTable.querySelectorAll("tr").forEach(row => {
      const rowData = Array.from(row.querySelectorAll("td")).map(td => td.textContent.trim());
      rows.push(rowData.join(","));
    });

    const csvContent = "data:text/csv;charset=utf-8," + rows.join("\n");
    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = "tracking_hpc.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  const downloadBtn = document.createElement("button");
  downloadBtn.textContent = "Download CSV";
  downloadBtn.className = "mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 ml-2";
  downloadBtn.addEventListener("click", downloadCSV);
  addRowBtn.parentNode.appendChild(downloadBtn);

  shiftSelect.addEventListener("change", () => {
    generateHeader();
    outputTable.innerHTML = "";
    addRow();
  });

  overtimeSelect.addEventListener("change", () => {
    generateHeader();
    outputTable.innerHTML = "";
    addRow();
  });

  generateHeader();
  addRow();
});
