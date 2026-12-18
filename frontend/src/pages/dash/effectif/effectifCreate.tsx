import { useState, useEffect } from "react";

import { useNavigate, useParams } from "react-router-dom";

import {type  Farm, farmApi } from "@/api/farm.api";
import {type  Building, buildingApi } from "@/api/building.api";
import {type  Effectif, effectifApi } from "@/api/effectif.api";
import { formatDateInput } from "@/utils/date";
import DashLayout from "@/layouts/DashLayout";

import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";

import ComponentCard from "@/components/common/ComponentCard";

import Label from "@/components/form/Label";
import Inputfield from "@/components/form/input/InputField";
import Select from "@/components/form/Select"
import TextArea from "@/components/form/input/TextArea";

import axios from "axios";

export default function effectifCreate() {
  const { id } = useParams()

  const [loading, setLoading] = useState(false);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [selectedFarmId, setSelectedFarmId] = useState("");
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});


  const isEdit =!!id;

  const[form, setForm] = useState<Omit<Effectif, 'id'>>({
    building_id: '',
    quantite: '',
    motif: '',
    description: '',
    date_mouvement: '',
    type_mouvement: ''

    
  });

  const navigate = useNavigate();



  // Farm
const handleSelectFarm = (value: string) => {
  setSelectedFarmId(value);

  // Réinitialiser le bâtiment sélectionné
  setForm((prev) => ({
    ...prev,
    building_id: ""
  }));

  setFieldErrors((prev) => ({
    ...prev,
    building_id: ""
  }));
};

  useEffect(() => {
    farmApi.getAll().then(data => {
      console.log(data)
      if(data !== null) setFarms( data)
    })  
  }, []);
  const optionFarm = farms.map(a => ({ value: a.id, label: a.name }));




  //Building
  const handleSelectBuilding = (value: string) => {
    console.log("Selected value:", value);
    setForm((prev) => ({
      ...prev,
      building_id: value
    }));   
  };

  useEffect(() => {
    buildingApi.getAll().then(data => {
      console.log(data)
      if(data !== null) setBuildings( data)
    })  
  }, []);
  const filteredBuildings = buildings.filter(
    (building) => String(building.farm_id) === String(selectedFarmId)
  );

  const optionBuildings = filteredBuildings.map(a => ({
    value: String(a.id),
    label: a.name
  }));

    // Farm
  const handleSelectTypeMouvement = (value: string) => {
    setForm((prev) => ({
      ...prev,
      type_mouvement: value
    }));
  };

  const optionTypeMouvement = [
    { value: "entree", label: "Entree"},
    { value: "sortie", label: "Sortie"},
  ]


      // Farm
  const handleSelectMotif = (value: string) => {
    setForm((prev) => ({
      ...prev,
      motif: value
    }));
  };

  const optionMotif = [
    { value: "don", label: "Don"},
    { value: "", label: "Sortie"},
  ]

  useEffect(() => {
  if (!id) return;

  const fetchEffectif = async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await effectifApi.getById(id);

      if (!data) {
        setError("Effectif introuvable.");
        return;
      }

      setForm({
        building_id: String(data.building_id ?? ""),
        quantite: String(data.quantite ?? ""),
        motif: data.motif ?? "",
        description: data.description ?? "",
        date_mouvement: data.date_mouvement
        ? formatDateInput(data.date_mouvement)
        : "",
        type_mouvement: data.type_mouvement ?? ""
      });

      const building = await buildingApi.getById(
        String(data.building_id)
      );

      if (building) {
        setSelectedFarmId(String(building.farm_id));
      }

    } catch (error) {
      console.error("Erreur :", error);
      setError("Impossible de récupérer l'effectif.");
    } finally {
      setLoading(false);
    }
  };

    fetchEffectif();
  }, [id]);


 
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true); 
    const errors: Record<string, string> = {};
    if (!form.quantite.trim()) {
      errors.quantite = "La quantite est obligatoire";
    }

    
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setLoading(false);
      return;
    }

    setFieldErrors({});
    
    try {
      if(isEdit){
        await effectifApi.update((id), form)
      } else {
        await effectifApi.create(form)
      }

      navigate('/effectifs')
    } 
    catch (err) {
      console.error("Erreur :", err);

      if (axios.isAxiosError(err)) {
        const message =
          err.response?.data?.message ||
          err.response?.data?.error ||
          "Une erreur est survenue.";

        setError(message);
      } else {
        setError("Une erreur inattendue est survenue.");
      }

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }finally{
      setLoading(false)
    }
  };

  return (
    <DashLayout>
      <PageMeta
        title={isEdit ? "Modifier un batiment " : " Ajouter un batiment"} 
       
        description="Mise à jour Effectif des sujets"
      />
      <PageBreadcrumb pageTitle="Effectif" />

      <ComponentCard  
        title= "Mise à jour Effectif des sujets"
        desc = {isEdit ? "Mise à jour": "Mise à jour" }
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



        <form onSubmit={handleSubmit} className="space-y-4">

          <div className="grid grid-cols-12 gap-4">

            <div className="col-span-6 md:col-span-4">
              <Label htmlFor="name">Date</Label>
              <Inputfield
                  type= "date"
                  name="date_mouvement"
                  placeholder="Date"
                  value={form.date_mouvement}
                  onChange={(e) => setForm({ ...form, date_mouvement: e.target.value })}
              />
              {fieldErrors.date_mouvement && (
                  <small className="mt-1 text-sm text-red-500">
                  {fieldErrors.date_mouvement}
                  </small>
              )}
            </div>

            <div className="col-span-12 md:col-span-4">
              <Label htmlFor="farm_id">Ferme</Label>

              <Select
                name="farm_id"
                options={optionFarm}
                placeholder="Sélectionner une ferme"
                onChange={handleSelectFarm}
                value={selectedFarmId}
              />
            </div>


            <div className="col-span-12 md:col-span-4">
              <Label htmlFor="building_id">Bâtiment</Label>

              <Select
                name="building_id"
                options={optionBuildings}
                placeholder="Sélectionner un bâtiment"
                onChange={handleSelectBuilding}
                value={String(form.building_id ?? "")}
              />
            </div>

            <div className="col-span-12 md:col-span-4">
                <Label htmlFor=""> Type de mouvement  </Label>
                <Select
                    name="type_mouvement"
                    
                    options = {optionTypeMouvement}
                    placeholder = "Select une ferme"
                    onChange={handleSelectTypeMouvement}
                    defaultValue= { isEdit ? String(form.type_mouvement)  : ""}
                />
                {fieldErrors.type_mouvement && (
                <small className="mt-1 text-sm text-red-500">
                    {fieldErrors.type_mouvement}
                </small>
                )}
            </div> 
          
            
            <div className="col-span-12 md:col-span-4">
                <Label htmlFor="motif">Motifs</Label>
                <Select
                    name="motif"
                    
                    options = {optionMotif}
                    placeholder = "Select un motif"
                    onChange={handleSelectMotif}
                    defaultValue= { isEdit ? String(form.motif)  : ""}
                />
                {fieldErrors.motif && (
                <small className="mt-1 text-sm text-red-500">
                    {fieldErrors.motif}
                </small>
                )}
            </div>

                
            <div className="col-span-6 md:col-span-4">
              <Label htmlFor="name">Quantité</Label>
              <Inputfield
                  name="name"
                  placeholder="Nom du Bâtiment"
                  value={form.quantite}
                  onChange={(e) => setForm({ ...form, quantite: e.target.value })}
              />
              {fieldErrors.quantite && (
                  <small className="mt-1 text-sm text-red-500">
                  {fieldErrors.quantite}
                  </small>
              )}
            </div>

        
            <div className="col-span-12 md:col-span-12">
              <Label htmlFor="msg">Descripion * </Label>
              <TextArea
                name="description"
                placeholder = "Description"
                value={form.description}
                onChange={(value) => setForm({ ...form, description: value })}
                rows={4}
              />
              {fieldErrors.descripion && (
                <small className="mt-1 text-sm text-red-500">
                  {fieldErrors.description}
                </small>
              )}
            </div>
            
    
            <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 mt-4 text-white bg-blue-600 rounded hover:bg-blue-700"
                >
                {loading ? "En cours..." : isEdit ? "Mettre à jour" : "Créer"}
            </button>
          </div>

        </form>        
      </ComponentCard>
      
    </DashLayout>
  );
}
     
 

