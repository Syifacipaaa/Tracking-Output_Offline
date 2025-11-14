document.addEventListener("DOMContentLoaded", () => {
  const tableHeader = document.getElementById("tableHeader");
  const outputTable = document.getElementById("outputTable");
  const shiftSelect = document.getElementById("shiftSelect");
  const overtimeSelect = document.getElementById("overtimeSelect");
  const addRowBtn = document.getElementById("addRowBtn");

  const modelOptions = [
    "Questar",
    "Galaxy 6",
    "VL Court Base",
    "Grand Court OOS",
    "Spiritain 2000"
  ];

  function generateHeader() {
    let header = `
      <tr>
        <th>No</th>
        <th>Operator / Line</th>
        <th>Model</th>
        <th>Output Shift (OK)</th>
        <th>Defect Shift</th>
    `;

    const overtime = Number(overtimeSelect.value);
    if (overtime > 0) {
      header += `
        <th>Output Lembur (OK)</th>
        <th>Defect Lembur</th>
      `;
    }

    header += `
        <th>Total OK</th>
        <th>Total Defect</th>
        <th>RFT (%)</th>
      </tr>
    `;

    tableHeader.innerHTML = header;
  }

  function addRow() {
    const overtime = Number(overtimeSelect.value);
    const row = document.createElement("tr");
    const rowNum = outputTable.querySelectorAll("tr").length + 1;

    let cells = `
      <td>${rowNum}</td>
      <td><input type="text" class="operator w-full p-1 border rounded" placeholder="Nama Operator / Line"></td>

      <td>
        <select class="model-select w-full p-1 border rounded">
          <option value="">Pilih Model</option>
          ${modelOptions.map(m => `<option>${m}</option>`).join("")}
        </select>
      </td>

      <td><input type="number" class="ok-shift w-20 border rounded text-center" value="0" min="0"></td>
      <td><input type="number" class="def-shift w-20 border rounded text-center" value="0" min="0"></td>
    `;

    if (overtime > 0) {
      cells += `
        <td><input type="number" class="ok-ot w-20 border rounded text-center" value="0" min="0"></td>
        <td><input type="number" class="def-ot w-20 border rounded text-center" value="0" min="0"></td>
      `;
    }

    cells += `
      <td class="total-ok font-bold text-center">0</td>
      <td class="total-defect font-bold text-center">0</td>
      <td class="rft font-bold text-center">0%</td>
    `;

    row.innerHTML = cells;
    outputTable.appendChild(row);

    row.querySelectorAll("input[type='number']").forEach(inp =>
      inp.addEventListener("input", updateTotals)
    );

    updateTotals();
  }

  function updateTotals() {
    let grandOk = 0;
    let grandDef = 0;

    outputTable.querySelectorAll("tr").forEach(row => {
      const okShift = Number(row.querySelector(".ok-shift")?.value || 0);
      const defShift = Number(row.querySelector(".def-shift")?.value || 0);
      const okOt = Number(row.querySelector(".ok-ot")?.value || 0);
      const defOt = Number(row.querySelector(".def-ot")?.value || 0);

      const totalOk = okShift + okOt;
      const totalDef = defShift + defOt;

      row.querySelector(".total-ok").textContent = totalOk;
      row.querySelector(".total-defect").textContent = totalDef;

      const rft = (totalOk + totalDef) > 0
        ? ((totalOk / (totalOk + totalDef)) * 100).toFixed(2)
        : 0;

      row.querySelector(".rft").textContent = rft + "%";

      if (rft < 90 && (totalOk + totalDef) > 0) {
        row.style.backgroundColor = "#fee2e2";
      } else {
        row.style.backgroundColor = "";
      }

      grandOk += totalOk;
      grandDef += totalDef;
    });

    const sumOkEl = document.getElementById("sumOk");
    const sumDefEl = document.getElementById("sumDefect");
    const sumRftEl = document.getElementById("sumRft");

    if (sumOkEl) sumOkEl.textContent = grandOk;
    if (sumDefEl) sumDefEl.textContent = grandDef;

    const totalAll = grandOk + grandDef;
    const grandRft = totalAll > 0 ? ((grandOk / totalAll) * 100).toFixed(2) : "0.00";
    if (sumRftEl) sumRftEl.textContent = grandRft + "%";
  }

  function downloadCSV() {
    const rows = [];
    const headers = Array.from(document.querySelectorAll("thead th"))
      .map(th => th.textContent.trim());
    rows.push(headers.join(","));

    outputTable.querySelectorAll("tr").forEach(row => {
      const cells = [];
      row.querySelectorAll("td").forEach(td => {
        const inp = td.querySelector("input, select");
        if (inp) {
          cells.push(String(inp.value).replace(/,/g, ""));
        } else {
          cells.push(td.textContent.trim().replace(/,/g, ""));
        }
      });
      rows.push(cells.join(","));
    });

    const csv = "data:text/csv;charset=utf-8," + rows.join("\n");
    const a = document.createElement("a");
    a.href = encodeURI(csv);
    a.download = "tracking_hpc_shift.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  const dl = document.createElement("button");
  dl.textContent = "Download CSV";
  dl.className = "mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 ml-2";
  dl.addEventListener("click", downloadCSV);
  addRowBtn.parentNode.appendChild(dl);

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

  addRowBtn.addEventListener("click", (e) => {
    e.preventDefault();
    addRow();
  });

  generateHeader();
  addRow();
});
