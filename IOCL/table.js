
//5th code 
function loadRegion(region) {
  let isLoading = false;
  
  if (isLoading) {
    return;
  }

  let currentRegionURL = '';
  switch (region) {
    case 'East':
      currentRegionURL = 'https://script.google.com/macros/s/AKfycbzq2_EpLQfJs-FmRf26UNDLLjBJytfDGILIeaQBio7mku7QI9vlRUTMsCLeKUjxhf4k5w/exec';
      break;
    case 'North':
      currentRegionURL = 'https://script.google.com/macros/s/AKfycby7-mD5A6l4cObP2x6HmhtaHTTlzt-TTqpioIoKDKOIUgQMCVSYrhd-Owg9Mu8AvY5hIg/exec';
      break;
    case 'West':
      currentRegionURL = 'https://script.google.com/macros/s/AKfycbyF6yqf_qA3p3UdkiURZBuJzcDwnvCzq__1HzI0PPVWcAjtyQOS8dxZ4-Z9wLNd5U8g/exec';
      break;
    case 'South':
      currentRegionURL = 'https://script.google.com/macros/s/AKfycbylyUi8PLo-ueTrdnoAQiLM404s1DiqsSdJTHRGJcnTpqylrulTdZ_O-wN3Yy4Wht2G/exec';
      break;
    case 'master':
      downloadMasterExcel();
      return;
    default:
      currentRegionURL = '';
  }

  isLoading = true;
  document.getElementById('mytable').innerHTML = '';
  document.getElementById('loader').classList.remove('hidden');

  fetch(currentRegionURL)
    .then((res) => res.json())
    .then((data) => {
      isLoading = false;
      document.getElementById('loader').classList.add('hidden');
      const sitedata = data;
      if (sitedata && sitedata.content.length > 1) {
        sitedata.content.sort((a, b) => new Date(b[0]) - new Date(a[0]));
        let th = '';
        let tdRange = [];
        switch (localStorage.getItem('role')) {
          case 'FE':
            th = `<thead><tr><th>Date</th><th>Site Code</th><th>Site Name</th><th>State</th><th>DO Office</th><th>Your Name</th><th>Audit Status</th><th>Attachment</th></tr></thead>`;
            tdRange = [0, 1, 2, 3, 4, 29, 32, 33];
            break;
          case 'SL':
            th = `<thead><tr><th>Date</th><th>Site Code</th><th>Site Name</th><th>State</th><th>DO Office</th><th>Total Tank</th><th>Online Tank</th><th>Offline Tank</th><th>Tank Offline Remark</th><th>Total DU</th><th>Online DU</th><th>Offline DU</th><th>DU Offline Remark</th><th>Motherboard Make</th><th>Motherboard Serial</th><th>UPS Status</th><th>UPS Remark</th><th>UPS Battery</th><th>UPS Battery Remark</th><th>DG Status</th><th>FCC Probe Shield</th><th>Zener Barrier</th><th>FCC Earth Voltage</th><th>Internet Connectivity</th><th>Site Status</th><th>Site Offline Remark</th><th>RDB VS CMS Status</th><th>Interlock Report</th><th>FOIR Report Last 5 Days</th><th>Your Name</th><th>ALL Report Status</th><th>IF Any Remark</th><th>Audit Status</th><th>Attachment</th></tr></thead>`;
            tdRange = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33];
            break;
          case 'admin':
            th = `<thead><tr><th>Date</th><th>Site Code</th><th>Site Name</th><th>State</th><th>DO Office</th><th>Total Tank</th><th>Online Tank</th><th>Offline Tank</th><th>Tank Offline Remark</th><th>Total DU</th><th>Online DU</th><th>Offline DU</th><th>DU Offline Remark</th><th>Motherboard Make</th><th>Motherboard Serial</th><th>UPS Status</th><th>UPS Remark</th><th>UPS Battery</th><th>UPS Battery Remark</th><th>DG Status</th><th>FCC Probe Shield</th><th>Zener Barrier</th><th>FCC Earth Voltage</th><th>Internet Connectivity</th><th>Site Status</th><th>Site Offline Remark</th><th>RDB VS CMS Status</th><th>Interlock Report</th><th>FOIR Report Last 5 Days</th><th>Your Name</th><th>ALL Report Status</th><th>IF Any Remark</th><th>Audit Status</th><th>Attachment</th><th>Anydesk OR IP</th><th>Password</th></tr></thead>`;
            tdRange = [...Array(36).keys()];
            break;
          default:
            th = '';
            tdRange = [];
        }

        let tr = [];
        sitedata.content.slice(1).forEach((cur) => {
          let td = [];
          cur.forEach((e, i) => {
            if (tdRange.includes(i)) {
              if (i === 0) {
                const date = new Date(e);
                const day = String(date.getDate()).padStart(2, '0');
                const month = String(date.getMonth() + 1).padStart(2, '0');
                const year = date.getFullYear();
                const hours = String(date.getHours()).padStart(2, '0');
                const minutes = String(date.getMinutes()).padStart(2, '0');
                const seconds = String(date.getSeconds()).padStart(2, '0');
                const formattedDate = `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;
                td.push(`<td>${formattedDate}</td>`);
              } else if (i === 33 && (localStorage.getItem('role') == 'SL' || localStorage.getItem('role') == 'FE')) {
                const imgLink = e ? `<a href="${e}" target="_blank">View</a>` : '';
                td.push(`<td>${imgLink}</td>`);
              } else {
                td.push(`<td>${e}</td>`);
              }
            }
          });
          tr.push(`<tr>${td.join('')}</tr>`);
        });

        document.getElementById('mytable').innerHTML = `${th}<tbody>${tr.join('')}</tbody>`;
        roDataArr = sitedata.content2;
        filterTable();
      }
    });
}

function downloadMasterExcel() {
  if (typeof XLSX === 'undefined') {
    alert('Excel library not loaded. Please check your connection.');
    return;
  }

  const masterURL = 'https://script.google.com/macros/s/AKfycbwbSYIkrxgipZEgWhlbdevdtEnyXrXm6pNvAGlirXtEe46omi3I3VxLnsFK4biJ2cgotw/exec';
  
  document.getElementById('loader').classList.remove('hidden');
  
  fetch(masterURL)
    .then((res) => {
      if (!res.ok) {
        throw new Error(`HTTP error! Status: ${res.status}`);
      }
      return res.json();
    })
    .then((data) => {
      document.getElementById('loader').classList.add('hidden');
      
      if (!data || !data.content || data.content.length <= 1) {
        alert('No data available for Master region.');
        return;
      }

      const role = localStorage.getItem('role') || 'admin';
      let header, tdRange;

      switch (role) {
        case 'FE':
          header = ['Date', 'Site Code', 'Site Name', 'State', 'DO Office', 'Your Name', 'Audit Status', 'Attachment'];
          tdRange = [0, 1, 2, 3, 4, 29, 32, 33];
          break;
        case 'SL':
          header = ['Date', 'Site Code', 'Site Name', 'State', 'DO Office', 'Total Tank', 'Online Tank', 'Offline Tank', 'Tank Offline Remark',
            'Total DU', 'Online DU', 'Offline DU', 'DU Offline Remark', 'Motherboard Make', 'Motherboard Serial', 'UPS Status', 'UPS Remark',
            'UPS Battery', 'UPS Battery Remark', 'DG Status', 'FCC Probe Shield', 'Zener Barrier', 'FCC Earth Voltage', 'Internet Connectivity',
            'Site Status', 'Site Offline Remark', 'RDB VS CMS Status', 'Interlock Report', 'FOIR Report Last 5 Days', 'Your Name',
            'ALL Report Status', 'IF Any Remark', 'Audit Status', 'Attachment'];
          tdRange = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33];
          break;
        case 'admin':
          header = ['Date', 'Site Code', 'Site Name', 'State', 'DO Office', 'Total Tank', 'Online Tank', 'Offline Tank', 'Tank Offline Remark',
            'Total DU', 'Online DU', 'Offline DU', 'DU Offline Remark', 'Motherboard Make', 'Motherboard Serial', 'UPS Status', 'UPS Remark',
            'UPS Battery', 'UPS Battery Remark', 'DG Status', 'FCC Probe Shield', 'Zener Barrier', 'FCC Earth Voltage', 'Internet Connectivity',
            'Site Status', 'Site Offline Remark', 'RDB VS CMS Status', 'Interlock Report', 'FOIR Report Last 5 Days', 'Your Name',
            'ALL Report Status', 'IF Any Remark', 'Audit Status', 'Attachment', 'Anydesk OR IP', 'Password'];
          tdRange = [...Array(36).keys()];
          break;
        default:
          header = ['Date', 'Site Code', 'Site Name', 'State', 'DO Office'];
          tdRange = [0, 1, 2, 3, 4];
      }

      // Sort data by date (A column) in descending order (latest first)
      const sortedContent = data.content.slice(1).sort((a, b) => new Date(b[0]) - new Date(a[0]));

      const dataArray = [header];
      sortedContent.forEach(row => {
        const rowData = [];
        row.forEach((cell, i) => {
          if (tdRange.includes(i)) {
            if (i === 0) { // A column (Date)
              let formattedDate = cell;
              try {
                const date = new Date(cell);
                if (!isNaN(date)) {
                  const day = String(date.getDate()).padStart(2, '0');
                  const month = String(date.getMonth() + 1).padStart(2, '0');
                  const year = date.getFullYear();
                  const hours = String(date.getHours()).padStart(2, '0');
                  const minutes = String(date.getMinutes()).padStart(2, '0');
                  const seconds = String(date.getSeconds()).padStart(2, '0');
                  formattedDate = `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
                }
              } catch (e) {
                console.warn('Invalid date:', cell);
              }
              rowData.push(formattedDate);
            } else {
              rowData.push(cell);
            }
          }
        });
        dataArray.push(rowData);
      });

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.aoa_to_sheet(dataArray);
      XLSX.utils.book_append_sheet(wb, ws, 'Master');
      XLSX.writeFile(wb, 'IOCL_Master_Data.xlsx');
    })
    .catch(error => {
      document.getElementById('loader').classList.add('hidden');
      console.error('Fetch error:', error);
      alert('Error fetching Master data: ' + error.message + '. Check console for details.');
    });
}

function filterTable() {
  let filter = document.getElementById('searchInput').value.toUpperCase();
  let filter2 = document.getElementById('site_name').value.toUpperCase();
  let rawSelected = Array.from(document.getElementById('state').selectedOptions)
    .map(option => option.value)
    .filter(val => val.trim() !== '');

  // Split values by "|" to support multiple state name variations in one option
  let filter3 = rawSelected
    .flatMap(val => val.split('|'))
    .map(val => val.trim().toUpperCase())
    .filter(Boolean);

  let rows = document.getElementById('mytable').getElementsByTagName('tr');
  for (let i = 1; i < rows.length; i++) {
    let code = rows[i].getElementsByTagName('td')[1];
    let state = rows[i].getElementsByTagName('td')[3];
    let name = rows[i].getElementsByTagName('td')[2];
    if (name && state && code) {
      let codeText = code.textContent || code.innerText;
      let nameText = name.textContent || name.innerText;
      let stateText = state.textContent || state.innerText;
      let stateMatch = false;

      let siteNameMatch = nameText.toUpperCase().indexOf(filter2) > -1;

      if (filter3.length === 0) {
        stateMatch = true;
      } else {
        for (let j = 0; j < filter3.length; j++) {
          if (stateText.toUpperCase().indexOf(filter3[j]) > -1) {
            stateMatch = true;
            break;
          }
        }
      }

      if (codeText.toUpperCase().indexOf(filter) > -1 && stateMatch && siteNameMatch) {
        rows[i].style.display = '';
      } else {
        rows[i].style.display = 'none';
      }
    }
  }
}


function downloadTable() {
  const wb = XLSX.utils.book_new(); // create new workbook
  const sheetName = 'IOCL'; // set sheet name
  let header, tdRange;

  switch (localStorage.getItem('role')) {
    case 'FE':
      header = ['Date','Site Code','Site Name','State','DO Office','Your Name','Audit Status','Attachment']; // set header row
      tdRange = [0, 1, 2, 3, 4, 29, 32, 33];
      break;
    case 'SL':
      header = ['Date','Site Code','Site Name','State','DO Office','Total Tank','Online Tank','Offline Tank','Tank Offline Remark',
        'Total DU','Online DU','Offline DU','DU Offline Remark','Motherboard Make','Motherboard Serial','UPS Status','UPS Remark','UPS Battery Status','UPS Battery Remark',
        'DG Status','FCC Probe Shield','Zener Barrier','FCC Earth Voltage','Internet Connectivity','Site Status','Site Offline Remark',
        'RDB VS CMS Status','Interlock Report','FOIR Report Last 5 Days','Your Name','ALL Report Status','IF Any Remark',
        'Audit Status','Attachment']; // set header row
      tdRange = [...Array(34).keys()];
      break;
    case 'admin':
      header = ['Date','Site Code','Site Name','State','DO Office','Total Tank','Online Tank','Offline Tank','Tank Offline Remark',
        'Total DU','Online DU','Offline DU','DU Offline Remark','Motherboard Make','Motherboard Serial','UPS Status','UPS Remark','UPS Battery Status','UPS Battery Remark',
        'DG Status','FCC Probe Shield','Zener Barrier','FCC Earth Voltage','Internet Connectivity','Site Status','Site Offline Remark',
        'RDB VS CMS Status','Interlock Report','FOIR Report Last 5 Days','Your Name','ALL Report Status','IF Any Remark',
        'Audit Status','Attachment','Anydesk OR IP','Password']; // set header row
      tdRange = [...Array(36).keys()];
      break;
    default:
      header = [];
      tdRange = [];
  }

  const rows = document.querySelectorAll('#mytable tbody tr');
  const filter = document.getElementById('searchInput').value.toUpperCase();
  const filter3 = localStorage.getItem('state') ? localStorage.getItem('state').split(',') : [];

  const data = [header]; // initialize data array with header row
  rows.forEach((row) => {
    const code = row.querySelector('td:nth-child(2)');
    const state = row.querySelector('td:nth-child(4)');
    if (code && state) {
      const codeText = code.textContent || code.innerText;
      const stateText = state.textContent || state.innerText;
      let stateMatch = false;
      if (filter3.length === 0) {
        stateMatch = true;
      } else {
        for (let j = 0; j < filter3.length; j++) {
          if (stateText.toUpperCase().indexOf(filter3[j].trim().toUpperCase()) > -1) {
            stateMatch = true;
            break;
          }
        }
      }
      if (codeText.toUpperCase().indexOf(filter) > -1 && stateMatch) {
        const cols = row.querySelectorAll('td');
        const colsArr = [];
        cols.forEach((col, i) => {
          if (tdRange.includes(i)) {
            colsArr.push(col.innerText);
          }
        });
        data.push(colsArr); // add row to data array
      }
    }
  });

  const ws = XLSX.utils.aoa_to_sheet(data); // convert data array to worksheet
  XLSX.utils.book_append_sheet(wb, ws, sheetName); // add worksheet to workbook

  XLSX.writeFile(wb, 'IOCL_Field_Audit.xlsx'); // save workbook as .xlsx file
}


//hide menu 
function hide() {
  const role = localStorage.getItem('role');
  var downloadButton = document.getElementById('download_button');
  var master = document.getElementById('master');
  var master_download = document.getElementById('master_download');
  if (role =='admin') {
    downloadButton.style.display = 'show';
    master.style.display='show';
    master_download.style.display='show';
  }
  else if (role =='SL') {
    downloadButton.style.display = 'show';
    master.style.display='none';
    master_download.style.display='none';
  }
  else{ downloadButton.style.display = 'none';
  master.style.display='none';
  master_download.style.display='none';


  }
}


function disableRightClick(event) {
  event.preventDefault(); // Prevent default right-click behavior
}

// Add event listener to the document for the contextmenu event (right-click)
document.addEventListener('contextmenu', disableRightClick);       


function downloadExcel() {
  // Set the currentRegionURL for master region
  let currentRegionURL = 'https://docs.google.com/spreadsheets/d/1x6pX-Gq_ny3uLnm3fkrQLSU0eWqNDBCfDIvQf4rItA8/edit#gid=0';
  
  // Create a temporary anchor element to trigger the download
  const downloadLink = document.createElement('a');
  downloadLink.href = currentRegionURL;
  downloadLink.download = 'master_data.xlsx'; // Specify the file name here
  
  // Append the anchor element to the body
  document.body.appendChild(downloadLink);
  
  // Trigger the click event on the anchor element
  downloadLink.click();
  
  // Cleanup: Remove the anchor element from the DOM
  document.body.removeChild(downloadLink);
}


function downloadMasterData() {
    // Loader दिसू दे
    document.getElementById('loader').classList.remove('hidden');

    let script = document.createElement('script');
    let callbackName = 'handleMasterData';
    script.src = 'https://script.google.com/macros/s/AKfycbwbSYIkrxgipZEgWhlbdevdtEnyXrXm6pNvAGlirXtEe46omi3I3VxLnsFK4biJ2cgotw/exec?callback=' + callbackName;
    document.body.appendChild(script);
}

function formatDateTime(value) {
    if (!value) return "";
    let d = new Date(value);
    if (isNaN(d.getTime())) return value; // जर date नाही तर जसंच्या तसं ठेव

    let day = String(d.getDate()).padStart(2, '0');
    let month = String(d.getMonth() + 1).padStart(2, '0');
    let year = d.getFullYear();

    let hours = String(d.getHours()).padStart(2, '0');
    let minutes = String(d.getMinutes()).padStart(2, '0');
    let seconds = String(d.getSeconds()).padStart(2, '0');

    return `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;
}

function handleMasterData(data) {
    console.log("Master data received", data);

    // Fixed header
    const headers = [
        'Date','Site Code','Site Name','State','DO Office','Total Tank','Online Tank','Offline Tank','Tank Offline Remark',
        'Total DU','Online DU','Offline DU','DU Offline Remark','Motherboard Make','Motherboard Serial','UPS Status','UPS Remark','UPS Battery Status','UPS Battery Remark',
        'DG Status','FCC Probe Shield','Zener Barrier','FCC Earth Voltage','Internet Connectivity','Site Status','Site Offline Remark',
        'RDB VS CMS Status','Interlock Report','FOIR Report Last 5 Days','Your Name','ALL Report Status','IF Any Remark',
        'Audit Status','Attachment','Anydesk OR IP','Password'
    ];

    // Header + formatted data तयार कर
    let finalData = [headers];

    // data.content मधील पहिला कॉलम format करून finalData मध्ये push कर
    for (let i = 1; i < data.content.length; i++) { // i=1 म्हणजे header सोडून
        let row = [...data.content[i]];
        row[0] = formatDateTime(row[0]); // पहिला कॉलम date-time format
        finalData.push(row);
    }

    // Excel तयार कर
    let wb = XLSX.utils.book_new();
    let ws = XLSX.utils.aoa_to_sheet(finalData);
    XLSX.utils.book_append_sheet(wb, ws, "IOCL_Master");

    XLSX.writeFile(wb, "IOCL_Master.xlsx");

    // Loader hide कर
    document.getElementById('loader').classList.add('hidden');
}

