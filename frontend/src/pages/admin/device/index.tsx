// src/pages/business/index.tsx

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {type  Farm, farmApi } from "@/api/farm.api";
import {type  Building, buildingApi } from "@/api/building.api";
import {type  Device, deviceApi } from "@/api/device.api";

import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";

import AdminLayout from "@/layouts/AdminLayout";
import { DynamicTable} from "@/components/tables/DynamicTable";
import type{ Column } from "@/components/tables/DynamicTable";
import  Button  from "@/components/button/Button";
import ComponentCard from "@/components/common/ComponentCard";

import {Edit,  BookOpen} from 'lucide-react'



const DevicePage = () => {
  const [elts, setElts] = useState<Device[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
const [farms, setFarms] = useState<Farm[]>([]);
const [buildings, setBuildings] = useState<Building[]>([]);

// Building
useEffect(() => {
  buildingApi.getAll().then(data => {
    if(data !== null) setBuildings( data)
  })  
}, []);

// Vaccin
useEffect(() => {
  farmApi.getAll().then(data => {
    if(data !== null) setFarms( data)
  })  
}, []);



const handleToggleStatus = async (device: Device) => {
  const newStatus = device.status === "inline" ? "offline" : "inline";

  try {
    await deviceApi.update(device.id, {
      ...device,
      status: newStatus,
    });

    setElts(prev =>
      prev.map(item =>
        item.id === device.id
          ? { ...item, status: newStatus }
          : item
      )
    );
  } catch (error) {
    console.error("Erreur changement statut :", error);
    alert("Impossible de modifier le statut");
  }
};

  const  EltCols:  Column<Device>[] = [
  

    {
      key: 'code',
      header: 'Device',
      sortable: true,
    
    },

    {
    key: 'building_id',
    header: 'Ferme',
    sortable: true,
    render:(_value, row) => {
        if (!row.building_id) return "-";
        const  building = buildings.find( b => b.id == _value) 
        if(building)  {
          const  ferme = farms.find( b => b.id == building?.farm_id) 
          return ferme?.name || '-'
        }
        
      }
    },

    {
      key: 'building_id',
      header: 'Batiment',
      sortable: true,
      render:(_value, row) => {
        if (!row.building_id) return "-";
        const  building = buildings.find( b => b.id == _value) 
      
        return building?.name || '-'
      }
    },

    {
      key: 'last_seen',
      header: 'Connexion',
      sortable: true,
      render: (_value, row) => {
        if (!row.last_seen) {
          return <span className="text-gray-500">Jamais connecté</span>;
        }

        const lastSeen = new Date(row.last_seen).getTime();
        const diff = Date.now() - lastSeen;

        const isOnline = diff <= 2 * 60 * 1000;

        return (
          <span className={isOnline ? "text-green-600" : "text-red-600"}>
            {isOnline ? "En ligne" : "Hors ligne"}
          </span>
        );
      },
    },

    {
      key: 'status',
      header: 'Statut',
      sortable: true,
      render: (_value, row) => {
        const isOnline = row.status === "inline";
        /*
        if (!isAdmin) {
          return (
            <span className={isOnline ? "text-green-600" : "text-red-600"}>
              {isOnline ? "En ligne" : "Hors ligne"}
            </span>
          );
        }
        */

        return (
          <button
            type="button"
            onClick={() => handleToggleStatus(row)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              isOnline ? "bg-green-500" : "bg-gray-400"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                isOnline ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        );
      },
    },



  
  ];

  /* =========================
     FETCH DATA
  ========================= */
  useEffect(() => {
    const load= async () => {
      try {
        const res = await deviceApi.getAll();

        console.log("🔥 RESPONSE Building:", res);
        const data = res;

        setElts(data);
      } catch (err) {
        console.error("❌ FETCH ERROR:", err);
        setError("Erreur lors du chargement des données");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);


  /* =========================
     LOADING
  ========================= */
  if (loading) {
    return <p>⏳ Chargement...</p>;
  }

  /* =========================
     ERROR
  ========================= */
  if (error) {
    return <p style={{ color: "red" }}>{error}</p>;
  }


  /* =========================
     UI
  ========================= */
  return (
    <AdminLayout>
      
      <PageMeta
        title="Device"
        description=""
      />
      <PageBreadcrumb pageTitle="Device" />
      
      <ComponentCard  
        title="Installation"
        desc = "Installation"
      >
        <div>
          
          <DynamicTable 
            data={elts} 
            columns={ EltCols }
            linkButton="/admin/device"
            actions={(elt) => (
              
              <div className="flex gap-1 justify-end">
                <Button  size="sm" variant="primary" className="bg-green-600 px-0 py-0">
                  <Link to = {`/admin/device/${elt.id}`}><Edit  size="15"/></Link>
                </Button> 
                
                <Button  size ="sm" variant="primary"  className="bg-blue-600 px-2">
                  <Link to = {`/admin/device/${elt.id}`}><BookOpen  size="15"/></Link>
                </Button>
              </div>
            )}
              
          >

          </DynamicTable>
        </div>
      </ComponentCard>
    </AdminLayout>
  );
};

export default DevicePage;