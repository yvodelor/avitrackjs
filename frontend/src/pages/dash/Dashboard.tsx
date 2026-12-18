import { useEffect, useMemo, useState } from "react";
import DashLayout from "@/layouts/DashLayout";
import { socket } from "@/services/socket";
//import axiosClient from "@/api/axiosClient";
import ReactECharts from "echarts-for-react";
import Select from "@/components/form/Select";
import Label from "@/components/form/Label";

//import React from 'react';
import { MetricGaugeCard } from '@/components/MetricGaugeCard';
import { type Alert, alertApi } from "@/api/alert.api";
import {  mesureApi } from "@/api/mesure.api";
import { type Building, buildingApi } from "@/api/building.api";
import { type Farm, farmApi } from "@/api/farm.api";
import { type Device, deviceApi } from "@/api/device.api";
import {type Souche,  soucheApi } from "@/api/souche.api";

import { type Vaccin, vaccinApi } from "@/api/vaccin.api";
import { type Vaccination, vaccinationApi } from "@/api/vaccination.api";
import { type Categorie, categorieApi } from "@/api/categorie.api";


import { dashboardCookie } from "@/utils/dashboardCookie";
import CalendrierVaccinal from "@/components/CalendrierVaccinal";

/*
|--------------------------------------------------------------------------
| Mesure retournée par le backend
|--------------------------------------------------------------------------
*/



/*
|--------------------------------------------------------------------------
| Structure utilisée pour le graphique
|--------------------------------------------------------------------------
*/

interface Measures {
  time: string;

  temperature?: number;
  temperatureDate?: string;

  humidity?: number;
  humidityDate?: string;

  ammoniac?: number;
  ammoniacDate?: string;

  poids?: number;
  poidsDate?: string;
}


export interface TypeAlert {
  id: number;
  code: string;
  couleur: string;
}





type NiveauAlerte = 'normal' | 'warning' | 'danger';
interface AlertResult {
    alerte: Alert;
    niveau: NiveauAlerte;
    message: string;
}

const rechercherAlerte = (
    table: Alert[],
    categorie: number,
    valeur: number,
    age: number,
    typeMesureId: number
): AlertResult | null => {

    if (!Array.isArray(table) || table.length === 0) {
        return null;
    }

    const alerte = table.find(item =>
        Number(item.categorie_id) === Number(categorie) &&
        Number(item.type_mesure_id) === Number(typeMesureId) &&
        Number(item.age_min) <= Number(age) &&
        Number(item.age_max) >= Number(age)
    );

    if (!alerte) return null;

    const min = Number(alerte.val_min);
    const max = Number(alerte.val_max);
    const limite = Number(alerte.val_limit);
    const mesure = Number(valeur);

    let message: string;
    let niveau: NiveauAlerte;

    if (mesure < min - limite || mesure > max + limite) {
        message = alerte.message_danger;
        niveau = 'danger';
    }
    else if (mesure < min || mesure > max) {
        message = alerte.message_warning;
        niveau = 'warning';
    }
    else {
        message = alerte.message;
        niveau = 'normal';
    }

    return {
        alerte,
        niveau,
        message
    };
};





/*
|--------------------------------------------------------------------------
| Correspondance type_mesure_id
|--------------------------------------------------------------------------
|
| À adapter si tes IDs sont différents dans ta table type_mesure.
|
*/



export default function Dashboard() {
  /*
  |--------------------------------------------------------------------------
  | Sélections
  |--------------------------------------------------------------------------
  */

  const [selectedFarm, setSelectedFarm] = useState<string>("");
  const [selectedBuilding, setSelectedBuilding] = useState<string>("");
  const [selectedDevice, setSelectedDevice] = useState<string>("");

  /*
  |--------------------------------------------------------------------------
  | Données
  |--------------------------------------------------------------------------
  */

  const [buildings, setBuildings] = useState<Building[]>([]);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [age, setAge] = useState<string>();
  const [souche, setSouche] = useState<Souche>();
  const [vaccins, setVaccin] = useState<Vaccin[]>([]);
  const [vaccinations, setVaccination] = useState<Vaccination[]>([]);
  const [building, setBuilding] = useState<Building>();
  const [categorie, setCategorie] = useState<Categorie>();
  const [alerts, setAlerts] = useState<Alert[]>([]);


  /*
  |--------------------------------------------------------------------------
  | Historique
  |--------------------------------------------------------------------------
  */

  const [history, setHistory] = useState<Measures[]>([]);

  /*
  |--------------------------------------------------------------------------
  | Valeurs actuelles
  |--------------------------------------------------------------------------
  */

  const [temperature, setTemperature] = useState<number>();
  const [humidity, setHumidity] = useState<number>();
  const [ammoniac, setAmmoniac] = useState<number>();
  const [poids, setPoids] = useState<number>();

  const [loading, setLoading] = useState(false);
//  const [alerts, setAlerts] = useState<AlertResult[]>([]);

  const [temperatureDate, setTemperatureDate] = useState<string>();
  const [humidityDate, setHumidityDate] = useState<string>();
  const [ammoniacDate, setAmmoniacDate] = useState<string>();
  const [poidsDate, setPoidsDate] = useState<string>();

  const [alertTemperature, setAlertTemperature] = useState<AlertResult | null>(null);
  const [alertHumidity, setAlertHumidity] = useState<AlertResult | null>(null);
  const [alertAmmoniac, setAlertAmmoniac] = useState<AlertResult | null>(null);
  const [alertPoids, setAlertPoids] = useState<AlertResult | null>(null);
  /*
  |--------------------------------------------------------------------------
  | Chargement des fermes
  |--------------------------------------------------------------------------
  */




const loadCalendrierData = async (batiment: Building) => {
  console.log('batiment', batiment)
  setBuilding(batiment);

  // Calcul de l'âge du bâtiment
  let ageCalcule = "";

  if (batiment.date_initial) {
    const debut = new Date(batiment.date_initial);
    const maintenant = new Date();

    debut.setHours(0, 0, 0, 0);
    maintenant.setHours(0, 0, 0, 0);

    const ageJours = Math.floor(
      (maintenant.getTime() - debut.getTime()) /
        (1000 * 60 * 60 * 24)
    );

    ageCalcule = ageJours >= 0 ? String(ageJours) : "";
  }

  if(ageCalcule !== undefined) setAge(ageCalcule);

  // Réinitialisation
  setSouche(undefined);
  setCategorie(undefined);
  setVaccin([]);
  setVaccination([]);

  try {
    console.log("Bâtiment :", batiment);

    // 1. Charger les vaccinations
    const vaccinationsData = await vaccinationApi.getByField(
      "building_id",
      Number(batiment.id)
    );

    setVaccination(
      Array.isArray(vaccinationsData)
        ? vaccinationsData
        : []
    );

    // 2. Vérifier la souche du bâtiment
    if (!batiment.souche_id) {
      console.warn("Aucune souche associée au bâtiment");
      return;
    }

    // 3. Charger la souche
    const soucheData = await soucheApi.getById(
      batiment.souche_id
    );

    console.log("SOUCHE COMPLÈTE :", soucheData);

    if (!soucheData) {
      console.warn("Souche introuvable");
      return;
    }

    setSouche(soucheData);

    console.log("SOUCHE ID :", soucheData.id);
    console.log("CATÉGORIE ID :", soucheData.categorie_id);

    // 4. Vérifier la catégorie
    if (!soucheData.categorie_id) {
      console.warn("Aucune catégorie associée à la souche");
      return;
    }

    // 5. Charger la catégorie
    const categorieData = await categorieApi.getById(
      soucheData.categorie_id
    );

    console.log("CATÉGORIE :", categorieData);

    setCategorie(categorieData ?? undefined);

    // 6. Charger les vaccins de cette catégorie
    const vaccinsData = await vaccinApi.getByField(
      "categorie_id",
      soucheData.categorie_id
    );

    setVaccin(
      Array.isArray(vaccinsData)
        ? vaccinsData
        : []
    );

  } catch (error) {
    console.error(
      "Erreur de chargement du calendrier vaccinal :",
      error
    );
  }
};

/* Pour charger les mesure */ 

const loadDeviceMeasures = async (deviceCode: string) => {
    if (!deviceCode) return;

    try {
        const mesureData = await mesureApi.getByField(
            'device_code',
            deviceCode
        );

        if (!Array.isArray(mesureData) || mesureData.length === 0) {
            console.warn("Aucune mesure disponible");
            return;
        }

        const getLast = (typeId: number) => {
            const mesures = mesureData
                .filter(item => Number(item.type_mesure_id) === typeId)
                .sort(
                    (a, b) =>
                        new Date(b.date).getTime() -
                        new Date(a.date).getTime()
                );

            return mesures[0];
        };

        const lastTemperature = getLast(1);
        const lastHumidity = getLast(2);
        const lastAmmoniac = getLast(3);
        const lastPoids = getLast(4);

        if (lastTemperature) {
            setTemperature(Number(lastTemperature.val));
            setTemperatureDate(lastTemperature.date);
        }

        if (lastHumidity) {
            setHumidity(Number(lastHumidity.val));
            setHumidityDate(lastHumidity.date);
        }

        if (lastAmmoniac) {
            setAmmoniac(Number(lastAmmoniac.val));
            setAmmoniacDate(lastAmmoniac.date);
        }

        if (lastPoids) {
            setPoids(Number(lastPoids.val));
            setPoidsDate(lastPoids.date);
        }

    } catch (error) {
        console.error("Erreur chargement mesures :", error);
    }
};


/* restitution des anciennes données */
useEffect(() => {
  let cancelled = false;

  const restoreDashboard = async () => {
    try {
      // 1. Charger les fermes
      const farmsData = await farmApi.getAll();

      if (cancelled) return;

      const farmList = farmsData ?? [];
      setFarms(farmList);

      if (farmList.length === 0) return;

      const saved = dashboardCookie.get();

      // 2. Déterminer la ferme à sélectionner
      let farmId = saved?.farmId ?? "";

      // Une seule ferme : sélection automatique
      if (farmList.length === 1) {
        farmId = String(farmList[0].id);
      }

      // Vérifier que la ferme enregistrée existe
      const farmExists = farmList.some(
        farm => String(farm.id) === farmId
      );

      if (!farmExists) {
        farmId = "";

        if (farmList.length > 1) {
          dashboardCookie.clear();
          return;
        }

        farmId = String(farmList[0].id);
      }

      setSelectedFarm(farmId);

      // 3. Charger les bâtiments de la ferme
      const buildingsData = await buildingApi.getByField(
        "farm_id",
        farmId
      );

      if (cancelled) return;

      console.log('can', buildingsData)

      const buildingList = buildingsData ?? [];
      setBuildings(buildingList);

      console.log("Bâtiments chargés :", buildingList);

      // 4. Restaurer le bâtiment
      let buildingId = saved?.buildingId ?? "";

      // Un seul bâtiment : sélection automatique
      if (buildingList.length === 1) {
        buildingId = String(buildingList[0].id);
      }

      if (!buildingId) return;

      const selectedBuildingData = buildingList.find(
        item => String(item.id) === buildingId
      );

      if (!selectedBuildingData) {
        dashboardCookie.save({
          farmId,
          buildingId: "",
          deviceCode: "",
        });
        return;
      }

      setSelectedBuilding(buildingId);

      // 5. Charger les données du calendrier
      await loadCalendrierData(selectedBuildingData);

      if (cancelled) return;
      console.log('c',cancelled)

      // 6. Charger les devices
      const devicesData = await deviceApi.getByField(
        "building_id",
        buildingId
      );


      console.log('SoucheDevice', devicesData)

      if (cancelled) return;

      const deviceList = devicesData ?? [];
      setDevices(deviceList);

      // 7. Restaurer le device
      const deviceExists = deviceList.some(
        device => String(device.code) === saved?.deviceCode
      );

      if (saved?.deviceCode && deviceExists) {
        setSelectedDevice(saved.deviceCode);
      }

      // 8. Mettre à jour le cookie
      dashboardCookie.save({
        farmId,
        buildingId,
        deviceCode:
          saved?.deviceCode && deviceExists
            ? saved.deviceCode
            : "",
      });

    } catch (error) {
      if (!cancelled) {
        console.error(
          "Erreur de restauration du dashboard :",
          error
        );
      }
    }
  };

  void restoreDashboard();

  return () => {
    cancelled = true;
  };
}, []);

/* Charger les Alert */
useEffect(() => {
    alertApi.getAll().then(data => {
        console.log('Alerts', data);
        if(data !== null) setAlerts(data);
    });
}, []);



useEffect(() => {
    if (!alerts.length || !categorie?.id || age === undefined) {
        return;
    }

    if (temperature !== undefined) {
        const resultat = rechercherAlerte(
            alerts,
            Number(categorie.id),
            temperature,
            Number(age),
            1
        );

        setAlertTemperature(resultat);
    }

    if (humidity !== undefined) {
        const resultat = rechercherAlerte(
            alerts,
            Number(categorie.id),
            humidity,
            Number(age),
            2
        );

        setAlertHumidity(resultat);
    }

    if (ammoniac !== undefined) {
        const resultat = rechercherAlerte(
            alerts,
            Number(categorie.id),
            ammoniac,
            Number(age),
            3
        );

        setAlertAmmoniac(resultat);
    }

    if (poids !== undefined) {
        const resultat = rechercherAlerte(
            alerts,
            Number(categorie.id),
            poids,
            Number(age),
            4
        );

        setAlertPoids(resultat);
    }

}, [
    alerts,
    categorie,
    age,
    temperature,
    humidity,
    ammoniac,
    poids
]);



useEffect(() => {
    if (!selectedDevice) {
        setTemperature(undefined);
        setHumidity(undefined);
        setAmmoniac(undefined);
        setPoids(undefined);
        setHistory([]);
        return;
    }

    void loadDeviceMeasures(selectedDevice);
    void loadHistory();

}, [selectedDevice]);
  /*
  |--------------------------------------------------------------------------
  | Options Select
  |--------------------------------------------------------------------------
  */

const optionFarm = useMemo(
    () =>
      farms.map((farm) => ({
        value: String(farm.id),
        label: farm.name,
      })),
    [farms]
);

const optionBuilding = useMemo(
() =>
    buildings.map((building) => ({
    value: String(building.id),
    label: building.name,
    })),
[buildings]
);

const optionDevice = useMemo(
() =>
    devices.map((device) => ({
    value: String(device.code),
    label: device.code,
    })),
    [devices]
);



  /*
  |--------------------------------------------------------------------------
  | Changement de ferme
  |--------------------------------------------------------------------------
  */

    const changeFarm = async (value: string) => {
        console.log("Selected farm:", value);

        setSelectedFarm(value);

        dashboardCookie.save({
        farmId: value,
        buildingId: "",
        deviceCode: "",
        });

        /*
        * Reset bâtiment + device
        */

        setSelectedBuilding("");
        setSelectedDevice("");

        setBuildings([]);
        setDevices([]);
        setHistory([]);

        setTemperature(undefined);
        setHumidity(undefined);
        setAmmoniac(undefined);
        setPoids(undefined);

        if (!value) {
        return;
        }

        try {
        const data = await buildingApi.getByField(
            "farm_id",
            value
        );
        console.log('batiment', data)
        if (data) {
            setBuildings(data);
        }
        } catch (error) {
        console.error(
            "Erreur chargement bâtiments :",
            error
        );
        }
    };

    /*
    |--------------------------------------------------------------------------
    | Changement de bâtiment
    |--------------------------------------------------------------------------
    */

    const changeBuilding = async (value: string) => {
        setSelectedBuilding(value);
        
        dashboardCookie.save({
        farmId: selectedFarm,
        buildingId: value,
        deviceCode: "",
        });

        setSelectedDevice("");
        setDevices([]);
        setHistory([]);

        setTemperature(undefined);
        setHumidity(undefined);
        setAmmoniac(undefined);
        setPoids(undefined);
     

        if (!value) {
        setBuilding(undefined);
        setSouche(undefined);
        setCategorie(undefined);
        setVaccin([]);
        setVaccination([]);
        setAge(undefined);
        return;
        }

        const batiment = buildings.find(
        (item) => String(item.id) === value
        );

        console.log('batiment', batiment)
        if (!batiment) {
            console.log('Le type de Bâtiment est introuvable')
            return;
        }

        // Charger toutes les données du calendrier
        //await loadCalendrierData(batiment);

        //calcule de l'age
        

        const dataAge = () => {
          const dateInitiale = new Date(batiment.date_initial);
          const aujourdHui = new Date();

          const difference = aujourdHui.getTime() - dateInitiale.getTime();

          const nombreDeJours = Math.floor(
              difference / (1000 * 60 * 60 * 24)
          );

          return String(nombreDeJours);
        };

        setAge(dataAge());


        // Charger les appareils du bâtiment
        try {
          const devicesData = await deviceApi.getByField(
              "building_id",
              value
          );

          setDevices(devicesData ?? []);
          } catch (error) {
          console.error("Erreur chargement devices :", error);
        }

        // Charger la souche
        
        const soucheData = await soucheApi.getById(batiment.souche_id);

        if (soucheData) {
            setSouche(soucheData);

            const categorieData = await categorieApi.getById(
                soucheData.categorie_id
            );

            setCategorie(categorieData ?? undefined);
        }

        // Charger les vaccination
        try {
            const vaccinationData = await vaccinationApi.getByField('building_id', batiment.id)
            if(vaccinationData != null)  setVaccination(vaccinationData);
            console.log('categorieData', vaccinationData)
        } 
        catch (error) {
            console.error("Erreur chargement Catgeorie :", error);
        }

        
    };

    /*
    |--------------------------------------------------------------------------
    | Changement de device
    |--------------------------------------------------------------------------
    */

    const changeDevice = async (value: string) => {
      
        console.log(  "Selected device:", value  );

        setSelectedDevice(value);

        dashboardCookie.save({
        farmId: selectedFarm,
        buildingId: selectedBuilding,
        deviceCode: value,
        });

        // Charger les vaccination

        setTemperature(undefined);
        setHumidity(undefined);
        setAmmoniac(undefined);
        setPoids(undefined);

        try {
          const mesureData = await mesureApi.getByField('device_code', value)
          console.log('mesureData', mesureData)
          
          

          const mesureTemperature = mesureData.filter(item => item.type_mesure_id == '1')
          const mesureHumidite = mesureData.filter(item => item.type_mesure_id == "2")
          const mesureAmmoniac = mesureData.filter(item => item.type_mesure_id == "3")
          const mesurePoids = mesureData.filter(item => item.type_mesure_id == "4")

          /* Les dernieres mesures */
          
          const lastTemperature = mesureTemperature[mesureTemperature.length -1].val
          const lastTemperatureDate = mesureTemperature[mesureTemperature.length -1].date
          setTemperature(Number(lastTemperature))
          setTemperatureDate(lastTemperatureDate)
          
          const lastHumidite = mesureHumidite[mesureHumidite.length -1].val
          const lastHumiditeDate = mesureHumidite[mesureHumidite.length -1].date
          setHumidity(Number(lastHumidite))
          setHumidityDate(lastHumiditeDate)

          const lastAmmoniac = mesureAmmoniac[mesureAmmoniac.length -1].val
          const lastAmmoniacDate = mesureAmmoniac[mesureAmmoniac.length -1].date
          setAmmoniac(Number(lastAmmoniac))
          setAmmoniacDate(lastAmmoniacDate)

          const lastPoids = mesurePoids[mesurePoids.length -1].val
          const lastPoidsDate = mesurePoids[mesurePoids.length -1].date
          setPoids(Number(lastPoids))
          setPoidsDate(lastPoidsDate)



        } 
        catch (error) {
            console.error("Erreur chargement Mesure :", error);

        }


          /*************************************
          ****** *les alerts ******************
          ************************************ */
          //Charger les alerts
       
          if(categorie){
              console.log("Alerts :", alerts);
              const test = alerts.find(item => Number(item.id) === 10);
              console.log("Alerte ID 10 :", test);
           
                /* Les alerts */

                /* Les alerts Temperaure */
                const resultatTemperature = rechercherAlerte(
                    alerts,
                    Number(categorie.id),
                    Number(temperature),
                    Number(age),
                    1
                );
                setAlertTemperature(resultatTemperature);
              
                /* Les alerts Humidity */
                const resultatHumidity = rechercherAlerte(
                      alerts,
                      Number(categorie.id),
                      Number(humidity),
                      Number(age),
                      2
                  );
                  setAlertHumidity(resultatHumidity);

                /* Les alertes Ammoniac */
                const resultatAmmoniac = rechercherAlerte(
                      alerts,
                      Number(categorie.id),
                      Number(humidity),
                      Number(age),
                      2
                  );
                  setAlertHumidity(resultatAmmoniac);

                /* Les Poids */
                const resultatPoids = rechercherAlerte(
                      alerts,
                      Number(categorie.id),
                      Number(humidity),
                      Number(age),
                      2
                  );
                  setAlertHumidity(resultatPoids);
             

                

                /* Les alerts Ammoniac */
                

          }

        

        /*
        * Reset anciennes valeurs
        */

        

        setHistory([]);

    };
 



  /*
  |--------------------------------------------------------------------------
  | Charger historique du device
  |--------------------------------------------------------------------------
  */



const loadHistory = async () => {
    if (!selectedDevice) return;

    setLoading(true);

    try {
        const data = await mesureApi.getByField('device_code', selectedDevice)
            

        const mesures = data ?? [];

        console.log("Historique récupéré :", mesures);

        if (!souche || !souche.id || !souche.categorie_id || !age) {
            console.warn("Souche, catégorie ou âge indisponible", {
                souche,
                age
            });
            return;
        }

        // Traitement de l'historique ici

    } catch (error) {
        console.error("Erreur chargement historique :", error);
    } finally {
        setLoading(false);
    }
};


/* Liste Vaccins  */
  useEffect(() => {
        vaccinApi.getAll().then(data => {
      console.log('vaccins', data)
      if(data !== null) setVaccin( data)
    })  
  }, []);

  /* Liste des alerts  */
  useEffect(() => {
        alertApi.getAll().then(data => {
      console.log('Alerts', data)
      if(data !== null) setAlerts( data)
    })  
  }, []);


  /*
  |--------------------------------------------------------------------------
  | Rejoindre le device
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    if (!selectedDevice) {
      return;
    }

    console.log(  "Join device:",  selectedDevice  );

    socket.emit(  "join-device", selectedDevice  );

    return () => {
      socket.emit( "leave-device",  selectedDevice  );
    };

  }, [selectedDevice]);

  /*
  |--------------------------------------------------------------------------
  | Temps réel
  |--------------------------------------------------------------------------
  */



  /*
  |--------------------------------------------------------------------------
  | Graphique ECharts
  |--------------------------------------------------------------------------
  */

  const chartOption = {
    tooltip: {
      trigger: "axis",
    },

    legend: {
      data: [
        "Température",
        "Humidité",
        "Ammoniac",
        "Poids",
      ],
    },

    xAxis: {
      type: "category",

      data: history.map(
        (m) =>
          new Date(
            m.time
          ).toLocaleTimeString()
      ),
    },

    yAxis: [
      {
        type: "value",
        name: "Température / Humidité",
      },

      {
        type: "value",
        name: "Ammoniac / Poids",
      },
    ],

    series: [
      {
        name: "Température",
        type: "line",
        smooth: true,

        data: history.map(
          (m) =>
            m.temperature ??
            null
        ),
      },

      {
        name: "Humidité",
        type: "line",
        smooth: true,

        data: history.map(
          (m) =>
            m.humidity ??
            null
        ),
      },

      {
        name: "Ammoniac",
        type: "line",
        smooth: true,

        yAxisIndex: 1,

        data: history.map(
          (m) =>
            m.ammoniac ??
            null
        ),
      },

      {
        name: "Poids",
        type: "line",
        smooth: true,

        yAxisIndex: 1,

        data: history.map(
          (m) =>
            m.poids ??
            null
        ),
      },
    ],
  };

  /*
  |--------------------------------------------------------------------------
  | Render
  |--------------------------------------------------------------------------
  */




  return (
    <DashLayout>

      <div className="p-6 bg-gray-100 min-h-screen">

        {/* ==================================================
            TITRE
        ================================================== */}
        <div className="flex justify-between items-center mb-4">

          <h1 className="text-3xl font-bold mb-6">
            Avitrack Dashboard
          </h1>

        </div>
        

        {/* ==================================================
            FILTRES
        ================================================== */}

        <div className="bg-white rounded-xl shadow p-5 mb-6">

          <div className="grid grid-cols-12 gap-4">

            {/* Ferme */}

            <div className="col-span-12 md:col-span-3">

              <Label htmlFor="farm_id">
                Ferme
              </Label>

              <Select
                name="farm_id"
                options={optionFarm}
                placeholder="Sélectionner une ferme"
                onChange={changeFarm}
                defaultValue={  selectedFarm  }
              />

            </div>

            {/* Bâtiment */}

            <div className="col-span-12 md:col-span-3">

              <Label htmlFor= "building_id"> Bâtiment </Label>

              <Select
                name="building_id"
                options={
                  optionBuilding
                }
                placeholder="Sélectionner un bâtiment"
                onChange={
                  changeBuilding
                }
                defaultValue={
                  selectedBuilding
                }
              />

            </div>

            {/* Device */}

            <div className="col-span-12 md:col-span-3">

              <Label htmlFor="device_id"> Device </Label>

              <Select
                name="device_id"
                options={ optionDevice }
                placeholder="Sélectionner un device"
                onChange={ changeDevice  }
                defaultValue={ selectedDevice  }
              />

            </div>

            <div className="col-span-12 md:col-span-3  flex justify-end pt-5">
              <button
                type="button"
                onClick={loadHistory}
                disabled={!selectedDevice || loading}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg
                          hover:bg-blue-700 disabled:bg-gray-400
                          disabled:cursor-not-allowed"
              >
                {loading ? "Actualisation..." : "Actualiser"}
              </button>
            </div>
          </div>

        </div>

        {/* ==================================================
            VALEURS ACTUELLES
        ================================================== */}

        <div className="grid md:grid-cols-4 gap-5 mb-6">

          {/* Température */}

          <div className="bg-white p-5 rounded-xl shadow">

            <p className="text-gray-500">
              Température
            </p>

            <h2 className="text-3xl font-bold">
              {temperature ??
                "--"}{" "}
              °C
            </h2>
            <span className="text-sm text-gray-500">
              {temperatureDate
                ? `${new Date(temperatureDate).toLocaleString("fr-FR")}`
                : "Aucun enregistrement"}
            </span>
          </div>

          {/* Humidité */}

          <div className="bg-white p-5 rounded-xl shadow">

            <p className="text-gray-500">
              Humidité
            </p>

            <h2 className="text-3xl font-bold">
              {humidity ??
                "--"}{" "}
              %
            </h2>
            <span className="text-sm text-gray-500">
              {humidityDate
                ? `${new Date(humidityDate).toLocaleString("fr-FR")}`
                : "Aucun enregistrement"}
            </span>
          </div>

          {/* Ammoniac */}

          <div className="bg-white p-5 rounded-xl shadow">

            <p className="text-gray-500">
              Ammoniac
            </p>

            <h2 className="text-3xl font-bold">
              {ammoniac ??
                "--"}{" "}
              ppm
            </h2>
            <span className="text-sm text-gray-500">
              {ammoniacDate
                ? `Dernière mesure : ${new Date(ammoniacDate).toLocaleString("fr-FR")}`
                : "Aucun enregistrement"}
            </span>
          </div>

          {/* Poids */}

          <div className="bg-white p-5 rounded-xl shadow">

            <p className="text-gray-500">
              Poids
            </p>

            <h2 className="text-3xl font-bold">
              {poids ??
                "--"}{" "}
              kg
            </h2>
            <span className="text-sm text-gray-500">
              {poidsDate
                ? `Dernière mesure : ${new Date(poidsDate).toLocaleString("fr-FR")}`
                : "Aucun enregistrement"}
            </span>
          </div>

        </div>



        {/* ==================================================
            Graphique en fonction de typeMesures
        ================================================== */}
        <div className="min-h-screen bg-gray-50 p-4 mb-4">
          <div className="w-full flex flex-col flex-row items-center justify-around gap-4 p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm w-full mx-auto">
            {/* Souche */}
            <div className="flex items-center gap-3 w-full sm:w-auto justify-center sm:justify-start">
              <div className="p-2.5 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg font-medium text-xs">
                Souche
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Type</span>
                <strong className="text-base font-semibold text-gray-800 dark:text-gray-100 uppercase tracking-wide">
                  {souche?.name}
                </strong>
              </div>
            </div>

            {/* Séparateur vertical (masqué sur mobile) */}
            <div className="hidden sm:block w-px h-8 bg-gray-200 dark:bg-gray-700" />

            {/* Âge */}
            <div className="w-full flex items-center gap-3 w-full sm:w-auto justify-center sm:justify-start">
              <div className="p-2.5 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-lg font-medium text-xs">
                Âge
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Durée</span>
                <div className="flex items-baseline gap-1">
                  <strong className="text-lg font-bold text-gray-800 dark:text-gray-100">
                    {age}
                  </strong>
                  <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                    jours
                  </span>
                </div>
              </div>
            </div>
          </div>
          

            <div className ="grid grid-cols-1 md:grid-cols-2">
           
              <MetricGaugeCard
                title="Température"
                metricType="temperature"
                current={temperature ?? 0}
                min={Number(alertTemperature?.alerte.val_min)}
                max={Number(alertTemperature?.alerte.val_max)}
                gaugeMin={0}
                gaugeMax={50}
                unit="°C"
                message={alertTemperature?.message}
              />
          

            
              <MetricGaugeCard
                title="Humidité"
                metricType="humidity"
                current={humidity ?? 0}
                min={Number(alertHumidity?.alerte.val_min)}
                max={Number(alertHumidity?.alerte.val_max)}
                gaugeMin={0}
                gaugeMax={100}
                unit="%"
                message={alertHumidity?.message}
              />
            
            <MetricGaugeCard
              title="Ammoniac"
              metricType="ammonia"
              current={ammoniac ?? 0}
              min={Number(alertAmmoniac?.alerte.val_min)}
              max={Number(alertAmmoniac?.alerte.val_max)}
              gaugeMin={0}
              gaugeMax={100}
              unit="ppm"
              message={alertAmmoniac?.message}
            />

            <MetricGaugeCard
                title="Poids Moyen"
                metricType="weight"
                current={poids ?? 0}
                min={Number(alertPoids?.alerte.val_min)}
                max={Number(alertPoids?.alerte.val_max)}
                gaugeMin={0}
                gaugeMax={5}
                unit="kg"
                message={alertPoids?.message}
              />
          
          </div>

        </div>



        <div className = "mb-4">
          <CalendrierVaccinal
            programmeVaccins={vaccins}
            vaccinationsRealisees={vaccinations}
            dateInitial={building?.date_initial ?? ""}
            nomBatiment={building?.name ?? ""}
            nomCategorie={categorie?.name ?? ""}
            nomSouche={souche?.name}
          />
        </div>

   


        {/* ==================================================
            HISTORIQUE
        ================================================== */}

        <div className="bg-white rounded-xl shadow p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">
              Historique des indicateurs
            </h2>
          </div>

          <div className="flex justify-between items-center mb-4">
            {loading && (
              <span className="text-gray-500">
                Chargement...
              </span>
            )}

          </div>

          {!selectedDevice ? (

            <div className="text-gray-500 py-10 text-center">
              Sélectionnez un device
              pour afficher les mesures.
            </div>

          ) : history.length === 0 ? (

            <div className="text-gray-500 py-10 text-center">
              Aucune mesure disponible.
            </div>

          ) : (

            <ReactECharts
              option={chartOption}
              style={{
                height: 400,
                width: "100%",
              }}
            />

          )}

        </div>

      </div>

    </DashLayout>
  );
}
