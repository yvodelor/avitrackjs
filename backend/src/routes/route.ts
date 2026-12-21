import { Router } from 'express'
import { authMiddleware } from '../middleware/authMiddleware'
import { roleMiddleware } from '../middleware/roleMiddleware'

import alertRoute from './alertRoute'
import buildingRoute from './buildingRoute'
import capteurRoute from './capteurRoute'

import categorieRoute from './categorieRoute'
import deviceRoute from './deviceRoute'
import farmRoute from './farmRoute'
import effectifRoute from './effectifRoute'
import soucheRoute from './soucheRoute'
import mesureRoute from './mesureRoute'

//import messageAlertRoute from './messageAlertRoute'
import moduleRoute from './moduleRoute'
import paysRoute from './paysRoute'
import vaccinationRoute from './vaccinationRoute'
import vaccinRoute from './vaccinRoute'
import villeRoute from './villeRoute'
import rapportRoute from './rapportRoute'
import userRoute from './userRoute'

//import typeAlertRoute from './typeAlertRoute'
import typeMesureRoute from './typeMesureRoute'
import supportRoute from './supportRoute'
import interventionRoute from './interventionRoute'



import { mesureController } from '../controllers/mesureController'


import { adminController } from "../controllers/adminController";





const router = Router()

//router.get( "/mesures/device/:deviceCode",  mesureController.getByDevice );

//router.post( "/alert/messages", alertController.getAlertMessages );
router.get( "/admin",  adminController );
router.use('/alert', alertRoute )

router.use('/pays', paysRoute )
router.use('/ville', villeRoute )
router.use('/souche', soucheRoute )
router.use('/support', supportRoute)

router.use('/rapport', rapportRoute)
router.use('/mesure', mesureRoute)
router.use('/user', userRoute)
/*


router.use('/module', moduleRoute)
router.use('/capteur', capteurRoute)

router.use('/type-alert', typeAlertRoute)
router.use('/type-mesure', typeMesureRoute)






router.use(authMiddleware)
// Route Privée





*/
router.use('/type_mesure', typeMesureRoute)
router.use('/categorie', categorieRoute)
router.use('/device', deviceRoute)
router.use('/intervention', interventionRoute)
router.use('/vaccin', vaccinRoute)
router.use('/vaccination', vaccinationRoute)
router.use('/farm', farmRoute)
router.use('/building', buildingRoute)

router.use('/effectif', effectifRoute) 



//router.use('/dashboard', dashRoute)


export default router;