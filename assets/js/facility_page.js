import { FacilityService } from "./services/facility_service.js";
import { LayoutUI } from "./ui/layout_ui.js";
import { FacilityUI } from "./ui/facility_ui.js";

const state = {
  allFacilities: [],
  query: "",
  typeId: "",
  districtId: "",
  page: 1
};

function renderDirectory() {
  const listContainer = document.getElementById("facility-list-container");
  const paginationContainer = document.getElementById("facility-pagination-container");
  const summaryElement = document.getElementById("facility-results-summary");

  const result = FacilityService.filterAndPaginate(state.allFacilities, {
    query: state.query,
    typeId: state.typeId,
    districtId: state.districtId,
    page: state.page,
    pageSize: 12
  });

  FacilityUI.renderDirectory(listContainer, paginationContainer, summaryElement, result, {
    onPageChange: (nextPage) => {
      state.page = nextPage;
      renderDirectory();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    onReset: () => {
      state.query = "";
      state.typeId = "";
      state.districtId = "";
      state.page = 1;

      const searchInput = document.getElementById("fasyankes-search");
      const typeSelect = document.getElementById("fasyankes-type");
      const districtSelect = document.getElementById("fasyankes-district");
      if (searchInput) searchInput.value = "";
      if (typeSelect) typeSelect.value = "";
      if (districtSelect) districtSelect.value = "";

      renderDirectory();
    }
  });
}

function bindEvents() {
  const form = document.getElementById("fasyankes-filter-form");
  const searchInput = document.getElementById("fasyankes-search");
  const typeSelect = document.getElementById("fasyankes-type");
  const districtSelect = document.getElementById("fasyankes-district");
  const resetBtn = document.getElementById("fasyankes-reset-btn");

  if (searchInput) {
    let timer = null;
    searchInput.addEventListener("input", () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        state.query = searchInput.value;
        state.page = 1;
        renderDirectory();
      }, 300);
    });
  }

  if (typeSelect) {
    typeSelect.addEventListener("change", () => {
      state.typeId = typeSelect.value;
      state.page = 1;
      renderDirectory();
    });
  }

  if (districtSelect) {
    districtSelect.addEventListener("change", () => {
      state.districtId = districtSelect.value;
      state.page = 1;
      renderDirectory();
    });
  }

  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      state.query = searchInput ? searchInput.value : "";
      state.page = 1;
      renderDirectory();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      state.query = "";
      state.typeId = "";
      state.districtId = "";
      state.page = 1;
      if (searchInput) searchInput.value = "";
      if (typeSelect) typeSelect.value = "";
      if (districtSelect) districtSelect.value = "";
      renderDirectory();
    });
  }
}

async function initFacilityPage() {
  const listContainer = document.getElementById("facility-list-container");
  const typeSelect = document.getElementById("fasyankes-type");
  const districtSelect = document.getElementById("fasyankes-district");

  FacilityUI.renderSkeleton(listContainer, 6);

  try {
    const data = await FacilityService.loadDirectoryData();
    state.allFacilities = data.facilities;
    FacilityUI.populateFilters(typeSelect, districtSelect, data.facilityTypes, data.districts);
    renderDirectory();
  } catch {
    FacilityUI.renderError(listContainer, initFacilityPage);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  LayoutUI.initNetworkStatusMonitor();
  LayoutUI.initMobileNavigation();
  bindEvents();
  initFacilityPage();
});
