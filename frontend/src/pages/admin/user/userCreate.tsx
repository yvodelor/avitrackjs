import { useState, useEffect } from "react";

import { useNavigate, useParams } from "react-router-dom";
import {type  User, userApi } from "@/api/user.api";


import DashLayout from "@/layouts/DashLayout";

import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";

import ComponentCard from "@/components/common/ComponentCard";

import Label from "@/components/form/Label";
//import Inputfield from "@/components/form/input/InputField";

import Select from "@/components/form/Select";


import axios from "axios"
export default function VaccinCreate() {
  const { id } = useParams()

  const [loading, setLoading] = useState(false);

 // const [souches, setSouches] = useState<Souche[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});


  const isEdit =!!id;

  const[form, setForm] = useState<Omit<User, 'id'>>({
    role: '',
    email: '',
    niveau_id: 0,
    name: '',
    phone: '',
    actif: false

  });

  const navigate = useNavigate();

  const handleSelectRole = (value: string) => {
    console.log("Selected value:", value);
    setForm((prev) => ({
      ...prev,
      role: value
    }));   
  };

  const handleSelectNiveau = (value: string) => {
    console.log("Selected value:", value);
    setForm((prev) => ({
      ...prev,
      niveau_id: Number(value)
    }));   
  };

  const handleSelectActif = (value: string) => {
    console.log("Selected value:", value);
    setForm((prev) => ({
      ...prev,
      actif: Boolean(value)
    }));   
  };


  const optionRole = [
    { value: "admin", label: "Admin"},
    { value: "veterinaire", label: "Vetrinaire"},
    { value: "fermier", label: "Fermier"}
  ]

  const optionActif = [
    { value: '1', label: "True"},
    { value: '0', label: "false"},
  ]

  const optionNiveau = [
    { value: "0", label: "0"},
    { value: "1", label: "1"},
    { value: "3", label: "3"},
    { value: "4", label: "4"},
    { value: "5", label: "5"},
  ]


  //Vaccin
  useEffect(() => {
    if(isEdit){
        userApi.getById(id).then(data => {
          console.log(data)
            if(data !== null) setForm({
              role: String(data.role) ?? "fermier",
              email: String(data.email) ?? "",
              niveau_id: Number(data.niveau_id) ?? 0,
              name: String(data.name) ?? "fermier",
              phone: String(data.phone) ?? "",
              actif: Boolean(data.actif) ?? false,
            })
        })
      }
    }, [id, isEdit]);

 
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true);
    const errors: Record<string, string> = {};
    if (!form.name.trim()) {
      errors.name = "Le nom est obligatoire";
    }
   


    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setLoading(false);
      return;
    }

    setFieldErrors({});
    
    try {
      if(isEdit){
        await userApi.update(id, form)
      }

      navigate('/admin/users')

      
    } catch(err){
      console.log(err)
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
        title={isEdit ? "Modifier un utilisateurs " : " Ajouter un utilisateur"} 
       
        description="Pays"
      />
      <PageBreadcrumb pageTitle="Role user" />

      <ComponentCard  
        title= "Users"
        desc = {isEdit ? "Modifier" : "Créer"}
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

        

           

            {/* Role */}
            <div className="col-span-12 md:col-span-6">
              <Label htmlFor="role"> Role  </Label>
              <Select
                name="role"
                
                options = {optionRole}
                placeholder = "Select un Role"
                onChange={handleSelectRole}
                defaultValue= { isEdit ? String(form.role)  : ""}
              />
            
            </div>

            {/* Niveau */}
            <div className="col-span-12 md:col-span-6">
              <Label htmlFor="niveau_id"> Niveau  </Label>
              <Select
                name="niveau_id"
                
                options = {optionNiveau}
                placeholder = "Select un Role"
                onChange={handleSelectNiveau}
                defaultValue= { isEdit ? String(form.niveau_id)  : ""}
              />
             
            </div>

            {/* Niveau */}
            <div className="col-span-12 md:col-span-6">
              <Label htmlFor="niveau_id"> Statut  </Label>
              <Select
                name="actif"
                
                options = {optionActif}
                placeholder = "Statut"
                onChange={handleSelectActif}
                defaultValue= { isEdit ? String(form.actif)  : ""}
              />
             
            </div>

  
          </div>
    
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 mt-4 text-white bg-blue-600 rounded hover:bg-blue-700"
          >
            {loading ? "En cours..." : isEdit ? "Mettre à jour" : "Créer"}
          </button>
        </form>        
      </ComponentCard>
      
    </DashLayout>
  );
}


