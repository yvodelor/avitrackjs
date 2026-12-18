
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { type Vaccination, vaccinationApi } from "@/api/vaccination.api";
import { type Vaccin, vaccinApi } from "@/api/vaccin.api";
import { type Building, buildingApi } from "@/api/building.api";
import { type Farm, farmApi } from "@/api/farm.api";

import DashLayout from "@/layouts/DashLayout";
import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";

import Label from "@/components/form/Label";
import Select from "@/components/form/Select";
import TextArea from "@/components/form/input/TextArea";
import Inputfield from "@/components/form/input/InputField";

import { formatDateInput } from "@/utils/date";
import axios from "axios";

export default function VaccinationCreate() {
  const { id } = useParams();
  const navigate = useNavigate();

  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [vaccins, setVaccins] = useState<Vaccin[]>([]);

  const [selectedFarmId, setSelectedFarmId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState<Omit<Vaccination, "id">>({
    building_id: "",
    vaccin_id: 0,
    date: "",
    vaccins: "",
    remarque: "",
  });

  // =========================================
  // CHARGEMENT DES FERMES
  // =========================================

  useEffect(() => {
    const loadFarms = async () => {
      try {
        const data = await farmApi.getAll();
        if (data) setFarms(data);
      } catch (err) {
        console.error("Erreur chargement fermes :", err);
      }
    };

    loadFarms();
  }, []);

  const optionFarm = farms.map((farm) => ({
    value: String(farm.id),
    label: farm.name,
  }));

  // =========================================
  // CHARGEMENT DES BATIMENTS
  // =========================================

  useEffect(() => {
    const loadBuildings = async () => {
      try {
        const data = await buildingApi.getAll();
        if (data) setBuildings(data);
      } catch (err) {
        console.error("Erreur chargement bâtiments :", err);
      }
    };

    loadBuildings();
  }, []);

  // Filtrer les bâtiments selon la ferme sélectionnée

  const filteredBuildings = buildings.filter(
    (building) =>
      String(building.farm_id) === String(selectedFarmId)
  );

  const optionBuildings = filteredBuildings.map((building) => ({
    value: String(building.id),
    label: building.name,
  }));

  // =========================================
  // CHARGEMENT DES VACCINS
  // =========================================

  useEffect(() => {
    const loadVaccins = async () => {
      try {
        const data = await vaccinApi.getAll();
        if (data) setVaccins(data);
      } catch (err) {
        console.error("Erreur chargement vaccins :", err);
      }
    };

    loadVaccins();
  }, []);

  const optionVaccin = vaccins.map((vaccin) => ({
    value: String(vaccin.id),
    label: vaccin.name,
  }));

  // =========================================
  // SELECTION FERME
  // =========================================

  const handleSelectFarm = (value: string) => {
    setSelectedFarmId(value);

    // Réinitialiser le bâtiment si la ferme change
    setForm((prev) => ({
      ...prev,
      building_id: "",
    }));
  };

  // =========================================
  // SELECTION BATIMENT
  // =========================================

  const handleSelectBuilding = (value: string) => {
    setForm((prev) => ({
      ...prev,
      building_id: value,
    }));
  };

  // =========================================
  // SELECTION VACCIN
  // =========================================

  const handleSelectVaccin = (value: string) => {
    setForm((prev) => ({
      ...prev,
      vaccin_id: Number(value),
    }));
  };

  // =========================================
  // CHARGEMENT VACCINATION EN MODE EDITION
  // =========================================

  useEffect(() => {
    if (!id) return;

    let cancelled = false;

    const loadVaccination = async () => {
      try {
        setLoading(true);
        setError(null);

        const data = await vaccinationApi.getById(id);

        if (!data || cancelled) return;

        // Trouver le bâtiment correspondant
        const allBuildings = await buildingApi.getAll();

        if (cancelled) return;

        const building = allBuildings?.find(
          (item) =>
            String(item.id) === String(data.building_id)
        );

        // Récupérer la ferme du bâtiment
        const farmId = building
          ? String(building.farm_id)
          : "";

        setSelectedFarmId(farmId);

        // Remplir le formulaire sans recopier id
        setForm({
          building_id: String(data.building_id ?? ""),
          vaccin_id: Number(data.vaccin_id ?? 0),
          date: formatDateInput(data.date),
          vaccins: data.vaccins ?? "",
          remarque: data.remarque ?? "",
        });

      } catch (err) {
        console.error("Erreur chargement vaccination :", err);

        if (!cancelled) {
          setError("Impossible de récupérer la vaccination.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadVaccination();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // =========================================
  // VALIDATION ET ENREGISTREMENT
  // =========================================

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError(null);

    const errors: Record<string, string> = {};

    if (!form.date.trim()) {
      errors.date = "La date est obligatoire.";
    }

    if (!form.building_id.trim()) {
      errors.building_id = "Le bâtiment est obligatoire.";
    }

    if (!form.vaccin_id) {
      errors.vaccin_id = "Veuillez sélectionner un vaccin.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setLoading(true);

    try {
      // Payload sans id
      const payload = {
        building_id: form.building_id,
        vaccin_id: form.vaccin_id,
        date: form.date,
        vaccins: form.vaccins,
        remarque: form.remarque,
      };

      console.log("Payload envoyé :", payload);

      if (isEdit && id) {
        await vaccinationApi.update(id, payload);
      } else {
        await vaccinationApi.create(payload);
      }

      navigate("/vaccinations");

    } catch (err) {
      console.error("Erreur :", err);

      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ??
          err.response?.data?.error ??
          "Une erreur est survenue."
        );
      } else {
        setError("Une erreur inattendue est survenue.");
      }

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

    } finally {
      setLoading(false);
    }
  };

  // =========================================
  // AFFICHAGE
  // =========================================

  return (
    <DashLayout>
      <PageMeta
        title={isEdit ? "Modifier Vaccination" : "Ajouter Vaccination"}
        description="Gestion des vaccinations"
      />

      <PageBreadcrumb pageTitle="Vaccination" />

      <ComponentCard
        title="Vaccination"
        desc={isEdit ? "Modifier une vaccination" : "Créer une vaccination"}
      >

        {error && (
          <div className="p-3 mb-4 rounded bg-red-100 border border-red-300">
            <span className="text-red-600">{error}</span>
          </div>
        )}

        {Object.keys(fieldErrors).length > 0 && (
          <div className="mb-4 rounded border border-red-300 bg-red-50 p-4">
            <h3 className="mb-2 font-semibold text-red-700">
              Veuillez corriger les erreurs suivantes :
            </h3>

            <ul className="list-disc pl-5 text-red-600">
              {Object.entries(fieldErrors).map(([field, message]) => (
                <li key={field}>{message}</li>
              ))}
            </ul>
          </div>
        )}

        {loading && isEdit ? (
          <p className="py-4 text-gray-500">
            Chargement de la vaccination...
          </p>
        ) : (

          <form onSubmit={handleSubmit} className="space-y-6">

            <div className="grid grid-cols-12 gap-4">

              {/* FERME */}

              <div className="col-span-12 md:col-span-6">
                <Label htmlFor="farm_id">Ferme *</Label>

                <Select
                  name="farm_id"
                  options={optionFarm}
                  placeholder="Sélectionner une ferme"
                  onChange={handleSelectFarm}
                  value={selectedFarmId}
                />
              </div>

              {/* BATIMENT */}

              <div className="col-span-12 md:col-span-6">
                <Label htmlFor="building_id">Bâtiment *</Label>

                <Select
                  name="building_id"
                  options={optionBuildings}
                  placeholder="Sélectionner un bâtiment"
                  onChange={handleSelectBuilding}
                  value={String(form.building_id)}
                />

                {fieldErrors.building_id && (
                  <small className="mt-1 text-sm text-red-500">
                    {fieldErrors.building_id}
                  </small>
                )}
              </div>

              {/* VACCIN */}

              <div className="col-span-12 md:col-span-6">
                <Label htmlFor="vaccin_id">Type de vaccin *</Label>

                <Select
                  name="vaccin_id"
                  options={optionVaccin}
                  placeholder="Sélectionner un vaccin"
                  onChange={handleSelectVaccin}
                  value={String(form.vaccin_id)}
                />

                {fieldErrors.vaccin_id && (
                  <small className="mt-1 text-sm text-red-500">
                    {fieldErrors.vaccin_id}
                  </small>
                )}
              </div>

              {/* DATE */}

              <div className="col-span-12 md:col-span-6">
                <Label htmlFor="date">Date réalisée *</Label>

                <Inputfield
                  name="date"
                  type="date"
                  value={String(form.date)}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      date: e.target.value,
                    }))
                  }
                />

                {fieldErrors.date && (
                  <small className="mt-1 text-sm text-red-500">
                    {fieldErrors.date}
                  </small>
                )}
              </div>

              {/* DETAILS */}

              <div className="col-span-12">
                <Label htmlFor="vaccins">Détails</Label>

                <TextArea
                  name="vaccins"
                  placeholder="Plus de détails"
                  value={form.vaccins}
                  onChange={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      vaccins: value,
                    }))
                  }
                  rows={3}
                />
              </div>

              {/* REMARQUE */}

              <div className="col-span-12">
                <Label htmlFor="remarque">Remarque</Label>

                <TextArea
                  name="remarque"
                  placeholder="Mettez votre remarque ici"
                  value={form.remarque}
                  onChange={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      remarque: value,
                    }))
                  }
                  rows={3}
                />
              </div>

            </div>

            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 mt-4 text-white bg-blue-600 rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {loading
                ? "En cours..."
                : isEdit
                  ? "Mettre à jour"
                  : "Créer"}
            </button>

          </form>
        )}

      </ComponentCard>
    </DashLayout>
  );
}
