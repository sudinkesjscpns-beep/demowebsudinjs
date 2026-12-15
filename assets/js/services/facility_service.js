import { ContentRepository } from "../repositories/content_repository.js";

const DEFAULT_FACILITY_PAGE_SIZE = 12;

export const FacilityService = {
  async loadDirectoryData() {
    const [facilitiesPayload, typesPayload, districtsPayload] = await Promise.all([
      ContentRepository.getFacilities(),
      ContentRepository.getFacilityTypes(),
      ContentRepository.getDistricts()
    ]);

    const facilityTypes = Array.isArray(typesPayload.facility_types)
      ? typesPayload.facility_types
      : [];
    const districts = Array.isArray(districtsPayload.districts)
      ? districtsPayload.districts
      : [];

    const typeMap = new Map(facilityTypes.map((t) => [t.facility_type_id, t.name]));
    const districtMap = new Map(districts.map((d) => [d.district_id, d.name]));

    const rawFacilities = Array.isArray(facilitiesPayload.facilities)
      ? facilitiesPayload.facilities
      : [];

    const enrichedFacilities = rawFacilities.map((fac) => ({
      ...fac,
      facility_type_name: typeMap.get(fac.facility_type_id) || "Fasilitas Kesehatan",
      district_name: districtMap.get(fac.district_id) || "Jakarta Selatan",
      services: Array.isArray(fac.services) ? fac.services : []
    }));

    return {
      facilities: enrichedFacilities,
      facilityTypes,
      districts
    };
  },

  filterAndPaginate(facilities, filters = {}) {
    const query = (filters.query || "").trim().toLowerCase();
    const typeId = filters.typeId || "";
    const districtId = filters.districtId || "";
    const pageSize = filters.pageSize || DEFAULT_FACILITY_PAGE_SIZE;

    const filtered = facilities.filter((fac) => {
      const matchType = !typeId || fac.facility_type_id === typeId;
      const matchDistrict = !districtId || fac.district_id === districtId;
      const matchQuery =
        !query ||
        (fac.name && fac.name.toLowerCase().includes(query)) ||
        (fac.address && fac.address.toLowerCase().includes(query)) ||
        fac.services.some((srv) => srv.toLowerCase().includes(query));

      return matchType && matchDistrict && matchQuery;
    });

    const totalItems = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const currentPage = Math.min(Math.max(1, Number(filters.page) || 1), totalPages);
    const startIndex = (currentPage - 1) * pageSize;

    return {
      items: filtered.slice(startIndex, startIndex + pageSize),
      total_items: totalItems,
      total_pages: totalPages,
      current_page: currentPage,
      page_size: pageSize
    };
  }
};
