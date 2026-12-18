
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { type Farm, farmApi } from "@/api/farm.api";
import { type Building, buildingApi } from "@/api/building.api";
import { type Souche, soucheApi } from "@/api/souche.api";

import DashLayout from "@/layouts/DashLayout";
import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import Label from "@/components/form/Label";
import Inputfield from "@/components/form/input/InputField";
import Select from "@/components/form/Select";

import { useAuth } from "@/context/authContext";
import axios from "axios";

export default function BuildingCreate() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { role } = useAuth();

  const isVeterinaire = role === "veterinaire";
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(false);

  const [farms, setFarms] = useState<Farm[]>([]);
  const [souches, setSouches] = useState<Souche[]>([]);

  const [error, setError] = useState<string | null>(null);

  const [fieldErrors, setFieldErrors] = useState<
    Record<string, string>
  >({});

  const [form, setForm] = useState<Omit<Building, "id">>({
    name: "",
    farm_id: "",
    souche_id: "",
    date_initial: "",
    capacity: "",

    effectif_initial: ""
  });

  // =========================================
  // FORM HANDLER
  // =========================================

  const handleChange = (field: string, value: string) => {
    setForm(prev => ({
      ...prev,
      [field]: value
    }));

    setFieldErrors(prev => ({
      ...prev,
      [field]: ""
    }));
  };

  // =========================================
  // LOAD FARMS
  // =========================================

  useEffect(() => {
    let cancelled = false;

    const fetchFarms = async () => {
      try {
        const data = await farmApi.getAll();

        console.log("Farms :", data);

        if (!cancelled) {
          setFarms(
            data.filter((item): item is Farm =>
              !!item &&
              item.id != null &&
              typeof item.name === "string"
            )
          );
        }

      } catch (err) {
        console.error("Erreur chargement fermes :", err);

        if (!cancelled) {
          setFarms([]);
        }
      }
    };

    fetchFarms();

    return () => {
      cancelled = true;
    };
  }, []);

  // =========================================
  // LOAD SOUCHES
  // =========================================

  useEffect(() => {
    let cancelled = false;

    const fetchSouches = async () => {
      try {
        const data = await soucheApi.getAll();

        console.log("Souches :", data);

        if (!cancelled) {
          setSouches(
            Array.isArray(data) ? data : []
          );
        }

      } catch (err) {
        console.error("Erreur chargement souches :", err);

        if (!cancelled) {
          setSouches([]);
        }
      }
    };

    fetchSouches();

    return () => {
      cancelled = true;
    };
  }, []);

  // =========================================
  // SELECT OPTIONS
  // =========================================

  const optionFarm = farms.map(farm => ({
    value: String(farm.id),
    label: farm.name
  }));

  const optionSouche = souches.map(souche => ({
    value: String(souche.id),
    label: souche.name
  }));

  // =========================================
  // LOAD BUILDING
  // =========================================

  useEffect(() => {
    if (!isEdit || !id) return;

    let cancelled = false;

    const fetchBuilding = async () => {
      try {
        setLoading(true);
        setError(null);

        const data = await buildingApi.getById(id);

        console.log("Building reçu :", data);

        if (!data) {
          setError("Bâtiment introuvable.");
          return;
        }

        if (cancelled) return;

        setForm({
          name: data.name ?? "",

          farm_id: String(data.farm_id ?? ""),

          souche_id: String(data.souche_id ?? ""),

          date_initial: data.date_initial
            ? new Date(data.date_initial).toISOString().slice(0, 10)
            : "",

          capacity: String(data.capacity ?? ""),

          effectif_initial: String(
            data.effectif_initial ?? ""
          )
        });

        console.log("Formulaire rempli :", {
          name: data.name,
          farm_id: data.farm_id,
          souche_id: data.souche_id,
          capacity: data.capacity
        });

      } catch (err) {
        console.error("Erreur chargement bâtiment :", err);

        if (!cancelled) {
          setError(
            axios.isAxiosError(err)
              ? err.response?.data?.message ??
                "Impossible de récupérer le bâtiment."
              : "Une erreur est survenue."
          );
        }

      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchBuilding();

    return () => {
      cancelled = true;
    };
  }, [id, isEdit]);

  // =========================================
  // VALIDATION
  // =========================================

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!form.name.trim()) {
      errors.name = "Le nom du bâtiment est obligatoire.";
    }

    if (!form.date_initial.trim()) {
      errors.date_initial = "La date initiale est obligatoire.";
    }

    if (!form.farm_id.trim()) {
      errors.farm_id = "Veuillez sélectionner une ferme.";
    }

    if (!form.souche_id.trim()) {
      errors.souche_id = "Veuillez sélectionner une souche.";
    }

    if (
      !form.capacity.trim() ||
      Number(form.capacity) <= 0
    ) {
      errors.capacity = "Veuillez entrer une capacité valide.";
    }

    if (
      !form.effectif_initial.trim() ||
      Number(form.effectif_initial) <= 0
    ) {
      errors.effectif_initial =
        "Veuillez entrer un effectif initial valide.";
    }

    setFieldErrors(errors);

    return Object.keys(errors).length === 0;
  };

  // =========================================
  // SUBMIT
  // =========================================

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError(null);

    if (!validateForm()) return;

    setLoading(true);

    try {
      console.log("Données envoyées :", form);

      if (isEdit && id) {
        await buildingApi.update(id, form);
      } else {
        await buildingApi.create(form);
      }

      navigate("/buildings");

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
        behavior: "smooth"
      });

    } finally {
      setLoading(false);
    }
  };

  // =========================================
  // ACCESS CONTROL
  // =========================================

  if (isVeterinaire) {
    return (
      <DashLayout>
        <div className="p-4 text-red-600">
          Vous n'avez pas les autorisations nécessaires
          pour accéder à cette page.
        </div>
      </DashLayout>
    );
  }

  // =========================================
  // RENDER
  // =========================================

  return (
    <DashLayout>
      <PageMeta
        title={isEdit ? "Modifier un bâtiment" : "Ajouter un bâtiment"}
        description="Gestion des bâtiments"
      />

      <PageBreadcrumb pageTitle="Bâtiment" />

      <ComponentCard
        title="Bâtiment"
        desc={
          isEdit
            ? "Modifier un bâtiment"
            : "Ajouter un bâtiment"
        }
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
            Chargement du bâtiment...
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">

            <div className="grid grid-cols-12 gap-4">

              {/* NOM */}

              <div className="col-span-12 md:col-span-6">
                <Label htmlFor="name">Nom *</Label>

                <Inputfield
                  name="name"
                  placeholder="Nom du bâtiment"
                  value={form.name ?? ""}
                  onChange={e =>
                    handleChange("name", e.target.value)
                  }
                />

                {fieldErrors.name && (
                  <small className="text-red-500">
                    {fieldErrors.name}
                  </small>
                )}
              </div>

              {/* FERME */}

              <div className="col-span-12 md:col-span-6">
                <Label htmlFor="farm_id">Ferme *</Label>

                <Select
                  name="farm_id"
                  options={optionFarm}
                  placeholder="Sélectionner une ferme"
                  onChange={value =>
                    handleChange("farm_id", value)
                  }
                  value={String(form.farm_id ?? "")}
                />

                {fieldErrors.farm_id && (
                  <small className="text-red-500">
                    {fieldErrors.farm_id}
                  </small>
                )}
              </div>

              {/* SOUCHE */}

              <div className="col-span-12 md:col-span-6">
                <Label htmlFor="souche_id">Souche *</Label>

                <Select
                  name="souche_id"
                  options={optionSouche}
                  placeholder="Sélectionner une souche"
                  onChange={value =>
                    handleChange("souche_id", value)
                  }
                  value={String(form.souche_id ?? "")}
                />

                {fieldErrors.souche_id && (
                  <small className="text-red-500">
                    {fieldErrors.souche_id}
                  </small>
                )}
              </div>

              {/* CAPACITE */}

              <div className="col-span-12 md:col-span-6">
                <Label htmlFor="capacity">Capacité (m²) *</Label>

                <Inputfield
                  name="capacity"
                  type="number"
                  placeholder="La superficie"
                  value={form.capacity ?? ""}
                  onChange={e =>
                    handleChange("capacity", e.target.value)
                  }
                />

                {fieldErrors.capacity && (
                  <small className="text-red-500">
                    {fieldErrors.capacity}
                  </small>
                )}
              </div>

              {/* DATE */}

              <div className="col-span-12 md:col-span-6">
                <Label htmlFor="date_initial">Date initiale *</Label>

                <Inputfield
                  type="date"
                  name="date_initial"
                  value={form.date_initial ?? ""}
                  onChange={e =>
                    handleChange("date_initial", e.target.value)
                  }
                />

                {fieldErrors.date_initial && (
                  <small className="text-red-500">
                    {fieldErrors.date_initial}
                  </small>
                )}
              </div>

              {/* EFFECTIF */}

              <div className="col-span-12 md:col-span-6">
                <Label htmlFor="effectif_initial">
                  Effectif initial *
                </Label>

                <Inputfield
                  name="effectif_initial"
                  type="number"
                  placeholder="1000"
                  value={form.effectif_initial ?? ""}
                  onChange={e =>
                    handleChange("effectif_initial", e.target.value)
                  }
                />

                {fieldErrors.effectif_initial && (
                  <small className="text-red-500">
                    {fieldErrors.effectif_initial}
                  </small>
                )}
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
