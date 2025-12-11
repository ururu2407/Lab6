/**
 * Розв'язок задачі Коші методом Рунге-Кутти 4-го порядку
 * з адаптивним кроком
 *
 * @param {function} f - функція, що описує задачу Коші
 * @param {number} x0 - початкове значення x
 * @param {number} y0 - початкове значення y
 * @param {number} xEnd - кінцеве значення x
 * @param {number} tol - похибка, за якої крок вважається достатньо маленьким
 * @returns {object} об'єкт з результатами обчислень
 * @property {number[]} xs - масив початкових значень x
 * @property {number[]} ys - масив початкових значень y
 * @property {object[]} tableRows - масив об'єктів з кроками обчислень
 * @property {number} x - значення x
 * @property {number} y - значення y
 * @property {number} h - крок обчислень
 * @property {number} err - похибка кроку
 * @property {number} tol - похибка, за якої крок вважається достатньо маленьким
 * */
function rungeKuttaAdaptive(f, x0, y0, xEnd, tol = 0.01) {
  let h = 0.1;
  let x = x0;
  let y = y0;
  let xs = [x];
  let ys = [y];
  let tableRows = [];

  while (x < xEnd) {
    if (x + h > xEnd) h = xEnd - x;

    // Рунге-Кутта 4-го порядку
    let k1 = h * f(x, y);
    let k2 = h * f(x + h / 2, y + k1 / 2);
    let k3 = h * f(x + h / 2, y + k2 / 2);
    let k4 = h * f(x + h, y + k3);
    let yNext = y + (k1 + 2 * k2 + 2 * k3 + k4) / 6;

    // Подвійний крок для похибки
    let h2 = h / 2;
    let k1_2 = h2 * f(x, y);
    let k2_2 = h2 * f(x + h2 / 2, y + k1_2 / 2);
    let k3_2 = h2 * f(x + h2 / 2, y + k2_2 / 2);
    let k4_2 = h2 * f(x + h2, y + k3_2);
    let yMid = y + (k1_2 + 2 * k2_2 + 2 * k3_2 + k4_2) / 6;

    let k1_3 = h2 * f(x + h2, yMid);
    let k2_3 = h2 * f(x + h2 + h2 / 2, yMid + k1_3 / 2);
    let k3_3 = h2 * f(x + h2 + h2 / 2, yMid + k2_3 / 2);
    let k4_3 = h2 * f(x + h, yMid + k3_3);
    let yDouble = yMid + (k1_3 + 2 * k2_3 + 2 * k3_3 + k4_3) / 6;

    let err = Math.abs(yNext - yDouble);

    // Зберігаємо крок у таблицю
    tableRows.push({
      x: x.toFixed(4),
      y: y.toFixed(6),
      h: h.toFixed(4),
      err: err.toExponential(2),
    });

    if (err < tol) {
      x += h;
      y = yNext;
      xs.push(x);
      ys.push(y);
    }

    // Автокорекція кроку
    h = h * Math.min(Math.max(0.8 * Math.pow(tol / err, 0.25), 0.1), 4);
  }

  return { xs, ys, tableRows };
}

/**
 * Розв'язок задачі Коші методом Рунге-Кутти 4-го порядку
 * @function solve
 * @description Розв'язок задачі Коші методом Рунге-Кутти 4-го порядку
 * @param {string} funcStr - рядок з функцією
 * @param {number} x0 - початкове значення x
 * @param {number} y0 - початкове значення y
 * @param {number} a - кінцеве значення x
 * @param {number} eps - похибка кроку, за якої крок вважається достатньо маленьким
 */
function solve() {
  const funcStr = document.getElementById("func").value;
  const x0 = parseFloat(document.getElementById("x0").value);
  const y0 = parseFloat(document.getElementById("y0").value);
  const a = parseFloat(document.getElementById("a").value);
  const eps = parseFloat(document.getElementById("eps").value);

  // Створюємо функцію з введеного рядка
  let f;
  try {
    f = new Function("x", "y", "return " + funcStr);
    f(0, 0); // перевірка на помилку
  } catch (e) {
    alert("Помилка у функції: " + e.message);
    return;
  }

  const result = rungeKuttaAdaptive(f, x0, y0, a, eps);

  // Побудова графіку
  let trace = {
    x: result.xs,
    y: result.ys,
    mode: "lines+markers",
    line: { shape: "spline", color: "blue" },
  };
  Plotly.newPlot("chart", [trace], {
    title: `Наближене рішення y' = ${funcStr}`,
    xaxis: { title: "x" },
    yaxis: { title: "y" },
  });

  // Вивід кроків у таблиці
  let html =
    "<table><tr><th>№</th><th>x</th><th>y</th><th>h</th><th>Похибка</th></tr>";
  result.tableRows.forEach((row, i) => {
    html += `<tr><td>${i + 1}</td><td>${row.x}</td><td>${row.y}</td><td>${
      row.h
    }</td><td>${row.err}</td></tr>`;
  });
  html += "</table>";
  document.getElementById("steps").innerHTML = html;
}
