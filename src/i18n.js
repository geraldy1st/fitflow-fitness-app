const dictionaries = {
  en: {
    'Accueil':'Home','Séance':'Workout','Catalogue':'Library','Nutrition':'Nutrition','Agenda':'Calendar','Profil':'Profile',
    'Paramètres':'Settings','Reste régulier.':'Stay consistent.','Les petites habitudes font les grands changements.':'Small habits create lasting change.',
    'TON ESPACE FITNESS':'YOUR FITNESS SPACE','Ouvrir le profil':'Open profile','ESPACE PERSONNEL':'PERSONAL SPACE',
    'Prêt à progresser ?':'Ready to make progress?','Chaque pas compte.':'Every step counts.','On bouge aujourd’hui ?':"Ready to move today?",
    'Ta forme, ton rythme, tes objectifs.':'Your fitness, your pace, your goals.','PROGRAMME DU JOUR':'TODAY’S PROGRAM',
    'Full body':'Full body','essentiel':'essentials','Une séance équilibrée à adapter à ton énergie du jour.':'A balanced session to match your energy today.',
    'Démarrer ma séance':'Start my workout','MINUTES':'MINUTES','SÉANCES TERMINÉES':'WORKOUTS COMPLETED',
    'KCAL / JOUR (EST.)':'KCAL / DAY (EST.)','Débutant':'Beginner','Intermédiaire':'Intermediate','Avancé':'Advanced','TON NIVEAU':'YOUR LEVEL',
    'Choisis ton terrain':'Choose your setup','ADAPTE TA SÉANCE':'MAKE IT YOURS','À la maison':'At home',
    'Sans matériel · Poids du corps':'No equipment · Bodyweight','Version équipée':'With equipment','Selon ton matériel disponible':'Based on your available equipment',
    'Nutrition du jour':'Today’s nutrition','Voir tout':'View all','OBJECTIF ÉNERGIE (EST.)':'DAILY ENERGY GOAL (EST.)',
    'Protéines':'Protein','Glucides':'Carbs','Lipides':'Fat','ENTRAÎNEMENT':'TRAINING','Ta prochaine séance':'Your next workout',
    'Génère une routine compatible avec tes équipements.':'Generate a routine that matches your equipment.',
    'Sans matériel':'No equipment','Exercices au poids du corps':'Bodyweight exercises','Avec matériel':'With equipment',
    'Selon ton profil et tes équipements':'Based on your profile and equipment','Aperçu des exercices':'Exercise preview',
    'BIBLIOTHÈQUE':'LIBRARY','Catalogue d’exercices':'Exercise library','Consulte les mouvements disponibles dans le prototype.':'Browse the exercises currently available.',
    'Poids du corps':'Bodyweight','Matériel':'Equipment','Équipement':'Equipment','ALIMENTATION':'NUTRITION',
    'Équilibre au quotidien':'Everyday balance','Idées de repas et repères nutritionnels estimatifs à adapter à tes besoins.':'Meal ideas and estimated nutrition guidance to adapt to your needs.',
    'ANALYSE PAR IA':'AI ANALYSIS','Ton repas, en un cliché.':'Your meal, in one photo.',
    'Photographie ton assiette pour obtenir une estimation des calories et des macros. Vérifie les portions avant de l’ajouter à ton journal.':'Take a photo of your plate to estimate calories and macros. Review the portions before adding it to your journal.',
    'Scanner mon repas':'Scan my meal','OBJECTIF CALORIQUE / JOUR':'DAILY CALORIE GOAL','consommées':'consumed',
    'Les objectifs sont des repères estimatifs. Les valeurs consommées proviennent de tes repas confirmés.':'Goals are estimates. Consumed values come from meals you have confirmed.',
    'Repas consommés aujourd’hui':'Meals eaten today','Ton journal est encore vide':'Your food journal is empty',
    'Scanne ton premier plat ou ajoute un repas pour suivre tes apports de la journée.':'Scan your first dish or add a meal to track your daily intake.',
    'Scanner un repas':'Scan a meal','Estimation nutritionnelle approximative':'Approximate nutrition estimate',
    'Idées de repas':'Meal ideas','Autres idées':'More ideas','Les calories et macronutriments sont des estimations générales, pas une prescription alimentaire.':'Calories and macronutrients are general estimates, not dietary prescriptions.',
    'repas':'meals','Paramètres personnels':'Personal settings','Modifie tes informations et tes préférences.':'Update your information and preferences.',
    'FITFLOW':'FITFLOW','MOVE WITH PURPOSE':'MOVE WITH PURPOSE',
    'PERSONNALISATION':'SETUP','Construisons ton':'Let’s build your','plan de départ.':'starting plan.',
    'Quelques informations pour adapter tes séances et tes recommandations.':'A few details to tailor your workouts and recommendations.',
    'Profil':'Profile','Prénom ou pseudo':'First name or nickname','Comment t’appeler ?':'What should we call you?','Âge':'Age',
    "Sexe utilisé pour l'estimation BMR":'Sex used for BMR estimate','Femme':'Female','Homme':'Male','Autre / non spécifié':'Other / not specified',
    'Poids (kg)':'Weight (kg)','Taille (cm)':'Height (cm)','Niveau':'Level','Objectif principal':'Main goal',
    'Perte de poids':'Weight loss','Progression douce et durable':'Steady, sustainable progress','Prise de muscle':'Muscle gain',
    'Force et développement musculaire':'Strength and muscle development','Maintien & forme':'Maintenance & fitness',
    'Équilibre et forme générale':'Balance and general fitness','Endurance':'Endurance','Cardio et capacité physique':'Cardio and physical capacity',
    'Matériel disponible':'Available equipment','Haltères':'Dumbbells','Élastiques':'Resistance bands','Barre de traction':'Pull-up bar',
    'Salle complète':'Full gym','Activité quotidienne':'Daily activity','Sédentaire':'Sedentary','Légèrement actif':'Lightly active',
    'Modérément actif':'Moderately active','Très actif':'Very active','Enregistrer mon profil':'Save my profile',
    'Créer mon profil':'Create my profile','Estimations générales, non médicales. Elles ne remplacent pas les conseils d’un professionnel.':'General, non-medical estimates. They do not replace professional advice.',
    'Langue de l’application':'App language','Français':'French','Anglais':'English','Espagnol':'Spanish',
    'Personnaliser tes séries':'Customize your sets','Mode Tabata automatique':'Automatic Tabata mode',
    'Désactive le bouton « Série terminée » : chaque intervalle valide automatiquement une série.':'Hide the “Set complete” button: each interval automatically completes a set.',
    'Durée d’effort (secondes)':'Work interval (seconds)','Durée de repos (secondes)':'Rest interval (seconds)',
    'Mode manuel':'Manual mode','Mode Tabata':'Tabata mode',
    'SESSION EN COURS':'WORKOUT IN PROGRESS','Entraînement':'Workout','Quitter la séance':'Exit workout',
    'Désactiver les sons':'Turn sounds off','Activer les sons':'Turn sounds on','Désactiver le guidage vocal':'Turn voice guidance off',
    'Activer le guidage vocal':'Turn voice guidance on','Alertes sonores':'Sound alerts','Guidage vocal':'Voice guidance',
    'Plein écran':'Fullscreen','Quitter le plein écran':'Exit fullscreen','Passer en plein écran':'Enter fullscreen',
    'DÉMONSTRATION À VENIR':'DEMO COMING SOON','Consignes':'Instructions','Modifier':'Edit','TEMPS DE REPOS':'REST TIME',
    'EFFORT':'WORK','REPOS':'REST','PRÊT':'READY','Démarrer':'Start','Pause':'Pause','Relancer':'Restart','Passer':'Skip',
    'SÉRIE TERMINÉE':'SET COMPLETE','TERMINER LA SÉANCE':'FINISH WORKOUT','ENREGISTRER LA SÉANCE':'SAVE WORKOUT',
    'EXERCICE SUIVANT':'NEXT EXERCISE','Exercice terminé':'Exercise complete','Série à effectuer':'Set to do',
    'série validée':'set completed','séries validées':'sets completed','répétitions':'reps','Répétitions':'Reps',
    'Charge (kg)':'Weight (kg)','Tes séries':'Your sets','PERSONNALISER':'CUSTOMIZE','Enregistrer':'Save',
    'TECHNIQUE & CONSEILS':'TECHNIQUE & TIPS','Aucune consigne détaillée n’est renseignée pour cet exercice.':'No detailed instructions are available for this exercise.',
    'Conseil':'Tip','Compris':'Got it','Exercice suivant : ':'Next exercise: ','Plus que dix secondes.':'Ten seconds left.',
    'Repos terminé. À toi de jouer.':'Rest is over. You’re up.','Série terminée. Temps de repos.':'Set complete. Rest time.',
    'Dernier exercice terminé.':'Last exercise complete.','Exercice terminé. Passe au suivant.':'Exercise complete. Move to the next one.',
    'Démarrer Tabata':'START TABATA','SÉANCE TERMINÉE':'WORKOUT COMPLETE','Série':'Set','exercice':'exercise',
    'Démonstration de l’exercice':'Exercise demonstration','Modifier les séries':'Edit sets',
    'ORGANISATION PERSONNELLE':'PERSONAL ORGANIZATION','Mon agenda':'My calendar',
    'Planifie tes entraînements et tes repas, puis retrouve ce que tu as réellement accompli.':'Plan workouts and meals, then review what you actually completed.',
    'VUE HEBDOMADAIRE':'WEEKLY VIEW','Semaine précédente':'Previous week','Aujourd’hui':'Today','Semaine suivante':'Next week',
    'Lun':'Mon','Mar':'Tue','Mer':'Wed','Jeu':'Thu','Ven':'Fri','Sam':'Sat','Dim':'Sun',
    'Sport':'Workout','Repas':'Meal','séances prévues':'workouts planned','séances terminées':'workouts completed',
    'repas prévus':'meals planned','repas consommés':'meals eaten','AUJOURD’HUI':'TODAY','JOUR PASSÉ':'PAST DAY','À VENIR':'UPCOMING',
    'Les journées passées sont consultables. Le planning n’est pas modifiable rétroactivement.':'Past days are read-only. You cannot edit previous plans.',
    'Planning prévu':'Planned','Réalisé / consommé':'Completed / consumed','Aucune activité planifiée pour cette journée.':'Nothing planned for this day.',
    'Les séances terminées et les repas confirmés apparaîtront ici.':'Completed workouts and confirmed meals will appear here.',
    'Heure à définir':'Time to be set','Réalisé':'Completed','Partielle':'Partial','Non réalisé':'Not completed','Planifié':'Planned',
    'exercices':'exercises','Marquer comme consommé':'Mark as eaten','Supprimer':'Delete','Terminée':'Completed',
    'Consommé':'Eaten','Valeurs nutritionnelles estimatives':'Estimated nutrition values',
    'Tu peux naviguer dans les semaines passées pour consulter ton historique et dans les semaines futures pour préparer ton programme.':'Browse past weeks to review your history and future weeks to plan ahead.',
    'Reprendre le planning de la semaine précédente':'Copy previous week’s plan','NOUVEL ÉVÉNEMENT':'NEW EVENT',
    'MODIFIER LE PLANNING':'EDIT PLAN','Planifier une séance':'Plan a workout','Planifier un repas':'Plan a meal',
    'Date':'Date','Heure':'Time','Nom de la séance':'Workout name','Générer une routine':'Generate a routine',
    'Exercices prévus':'Planned exercises','Ajouter un exercice du catalogue…':'Add an exercise from the library…',
    'Notes (facultatif)':'Notes (optional)','Ex. : séance légère, travailler la technique…':'E.g. light session, focus on technique…',
    'Choisir une idée de repas':'Choose a meal idea','Repas personnalisé':'Custom meal','Nom du repas':'Meal name',
    'Moment de la journée':'Meal type','Calories':'Calories','Protéines (g)':'Protein (g)','Glucides (g)':'Carbs (g)','Lipides (g)':'Fat (g)',
    'Annuler':'Cancel','Planification enregistrée.':'Plan saved.','Ajoute au moins un exercice à cette séance.':'Add at least one exercise to this workout.',
    'Donne un nom à ton repas.':'Give your meal a name.','Tu peux planifier uniquement aujourd’hui ou une date future.':'You can only plan today or a future date.',
    'Cet exercice est déjà dans la séance.':'This exercise is already in the workout.',
    'Aucun événement à copier depuis la semaine précédente.':'There are no events to copy from last week.',
    'Scanner un repas':'Scan a meal','NUTRITION INTELLIGENTE':'SMART NUTRITION',
    'Photographie ton assiette : l’IA identifie les aliments et estime les portions et les macronutriments.':'Take a photo of your plate: AI identifies foods and estimates portions and macronutrients.',
    'Ajoute une photo de ton plat':'Add a photo of your meal',
    'Pour de meilleurs résultats, prends la photo au-dessus de l’assiette, avec une bonne lumière.':'For best results, take the photo from above the plate in good lighting.',
    'Prendre une photo':'Take a photo','Choisir dans ma galerie':'Choose from gallery','Changer la photo':'Change photo',
    'Estimation indicative.':'Indicative estimate.','Le service IA n’est pas encore configuré. La connexion Supabase doit être activée avant de lancer une analyse.':'The AI service is not configured yet. Supabase must be connected before analysis can run.',
    'L’analyse n’a pas abouti. Réessaie dans quelques instants.':'Analysis failed. Please try again shortly.',
    'Aucun aliment n’a pu être identifié. Essaie une photo plus nette, prise au-dessus de l’assiette.':'No food could be identified. Try a clearer photo taken from above.',
    'Analyser mon plat':'Analyze my meal','Analyse en cours…':'Analyzing…','L’analyse peut prendre quelques secondes. Garde cette fenêtre ouverte.':'Analysis may take a few seconds. Keep this window open.',
    'RÉSULTAT DE L’ANALYSE':'ANALYSIS RESULT','Vérifie ton repas':'Review your meal','≈ Estimation':'≈ Estimate',
    'Type de repas':'Meal type','Aliments détectés':'Detected foods','élément':'item','éléments':'items',
    'Quantité estimée':'Estimated quantity','Ajouter un ingrédient manuellement':'Add an ingredient manually',
    'Nouvel ingrédient':'New ingredient','Nom de l’aliment':'Food name','Quantité (g)':'Quantity (g)',
    'Ajouter cet aliment':'Add this food','À vérifier':'Please review','TOTAL ESTIMÉ DU REPAS':'ESTIMATED MEAL TOTAL',
    'Confirmer et ajouter':'Confirm and add','Reprendre':'Try again','Le scanner photo est intégré, mais l’analyse IA attend la configuration du service sécurisé Supabase.':'The photo scanner is ready, but AI analysis requires the secure Supabase service to be configured.',
    'La photo est trop volumineuse. Choisis une image de moins de 12 Mo.':'The photo is too large. Choose an image under 12 MB.',
    'Choisis un fichier image.':'Choose an image file.','Cette photo ne peut pas être lue. Essaie un fichier JPG, PNG ou WEBP.':'This photo cannot be read. Try a JPG, PNG or WEBP file.',
    'Impossible de préparer cette image sur cet appareil.':'Could not prepare this image on this device.',
    'La compression de la photo a échoué. Essaie une autre image.':'Photo compression failed. Try another image.',
    'Impossible de lire la photo.':'Could not read the photo.','Une erreur est survenue pendant l’analyse.':'An error occurred during analysis.',
    'Aliment':'Food','Mon repas':'My meal','Petit-déjeuner':'Breakfast','Déjeuner':'Lunch','Dîner':'Dinner','Collation':'Snack',
    'protéines':'protein','glucides':'carbs','lipides':'fat'
  },
  es: {
    'Accueil':'Inicio','Séance':'Entrenamiento','Catalogue':'Catálogo','Nutrition':'Nutrición','Agenda':'Agenda','Profil':'Perfil',
    'Paramètres':'Ajustes','Reste régulier.':'Mantén la constancia.','Les petites habitudes font les grands changements.':'Los pequeños hábitos crean grandes cambios.',
    'TON ESPACE FITNESS':'TU ESPACIO FITNESS','Ouvrir le profil':'Abrir perfil','ESPACE PERSONNEL':'ESPACIO PERSONAL',
    'Prêt à progresser ?':'¿Listo para progresar?','Chaque pas compte.':'Cada paso cuenta.','On bouge aujourd’hui ?':'¿Nos movemos hoy?',
    'Ta forme, ton rythme, tes objectifs.':'Tu forma, tu ritmo, tus objetivos.','PROGRAMME DU JOUR':'PROGRAMA DE HOY',
    'Full body':'Cuerpo completo','essentiel':'esencial','Une séance équilibrée à adapter à ton énergie du jour.':'Una sesión equilibrada que puedes adaptar a tu energía de hoy.',
    'Démarrer ma séance':'Empezar mi sesión','MINUTES':'MINUTOS','SÉANCES TERMINÉES':'SESIONES COMPLETADAS',
    'KCAL / JOUR (EST.)':'KCAL / DÍA (EST.)','Débutant':'Principiante','Intermédiaire':'Intermedio','Avancé':'Avanzado','TON NIVEAU':'TU NIVEL',
    'Choisis ton terrain':'Elige tu entorno','ADAPTE TA SÉANCE':'ADAPTA TU SESIÓN','À la maison':'En casa',
    'Sans matériel · Poids du corps':'Sin material · Peso corporal','Version équipée':'Con equipamiento','Selon ton matériel disponible':'Según el material disponible',
    'Nutrition du jour':'Nutrición de hoy','Voir tout':'Ver todo','OBJECTIF ÉNERGIE (EST.)':'OBJETIVO DE ENERGÍA (EST.)',
    'Protéines':'Proteínas','Glucides':'Carbohidratos','Lipides':'Grasas','ENTRAÎNEMENT':'ENTRENAMIENTO','Ta prochaine séance':'Tu próximo entrenamiento',
    'Génère une routine compatible avec tes équipements.':'Genera una rutina adaptada a tu equipamiento.',
    'Sans matériel':'Sin material','Exercices au poids du corps':'Ejercicios con peso corporal','Avec matériel':'Con material',
    'Selon ton profil et tes équipements':'Según tu perfil y tu equipamiento','Aperçu des exercices':'Vista previa de ejercicios',
    'BIBLIOTHÈQUE':'BIBLIOTECA','Catalogue d’exercices':'Catálogo de ejercicios','Consulte les mouvements disponibles dans le prototype.':'Consulta los movimientos disponibles.',
    'Poids du corps':'Peso corporal','Matériel':'Material','Équipement':'Equipamiento','ALIMENTATION':'ALIMENTACIÓN',
    'Équilibre au quotidien':'Equilibrio diario','Idées de repas et repères nutritionnels estimatifs à adapter à tes besoins.':'Ideas de comidas y referencias nutricionales estimadas que puedes adaptar.',
    'ANALYSE PAR IA':'ANÁLISIS CON IA','Ton repas, en un cliché.':'Tu comida, en una foto.',
    'Photographie ton assiette pour obtenir une estimation des calories et des macros. Vérifie les portions avant de l’ajouter à ton journal.':'Fotografía tu plato para estimar calorías y macros. Revisa las porciones antes de añadirlo a tu diario.',
    'Scanner mon repas':'Escanear mi comida','OBJECTIF CALORIQUE / JOUR':'OBJETIVO DE CALORÍAS / DÍA','consommées':'consumidas',
    'Les objectifs sont des repères estimatifs. Les valeurs consommées proviennent de tes repas confirmés.':'Los objetivos son estimaciones. Los valores consumidos proceden de comidas confirmadas.',
    'Repas consommés aujourd’hui':'Comidas de hoy','Ton journal est encore vide':'Tu diario está vacío',
    'Scanne ton premier plat ou ajoute un repas pour suivre tes apports de la journée.':'Escanea tu primer plato o añade una comida para seguir tu consumo diario.',
    'Scanner un repas':'Escanear una comida','Estimation nutritionnelle approximative':'Estimación nutricional aproximada',
    'Idées de repas':'Ideas de comidas','Autres idées':'Más ideas','Les calories et macronutriments sont des estimations générales, pas une prescription alimentaire.':'Las calorías y los macronutrientes son estimaciones generales, no una prescripción dietética.',
    'repas':'comidas','Paramètres personnels':'Ajustes personales','Modifie tes informations et tes préférences.':'Modifica tu información y tus preferencias.',
    'FITFLOW':'FITFLOW','MOVE WITH PURPOSE':'MUÉVETE CON PROPÓSITO',
    'PERSONNALISATION':'CONFIGURACIÓN','Construisons ton':'Vamos a crear tu','plan de départ.':'plan inicial.',
    'Quelques informations pour adapter tes séances et tes recommandations.':'Unos datos para adaptar tus sesiones y recomendaciones.',
    'Profil':'Perfil','Prénom ou pseudo':'Nombre o apodo','Comment t’appeler ?':'¿Cómo te llamamos?','Âge':'Edad',
    "Sexe utilisé pour l'estimation BMR":'Sexo utilizado para estimar el metabolismo basal','Femme':'Mujer','Homme':'Hombre','Autre / non spécifié':'Otro / no especificado',
    'Poids (kg)':'Peso (kg)','Taille (cm)':'Altura (cm)','Niveau':'Nivel','Objectif principal':'Objetivo principal',
    'Perte de poids':'Pérdida de peso','Progression douce et durable':'Progreso gradual y sostenible','Prise de muscle':'Ganar músculo',
    'Force et développement musculaire':'Fuerza y desarrollo muscular','Maintien & forme':'Mantenerse en forma',
    'Équilibre et forme générale':'Equilibrio y forma general','Endurance':'Resistencia','Cardio et capacité physique':'Cardio y capacidad física',
    'Matériel disponible':'Material disponible','Haltères':'Mancuernas','Élastiques':'Bandas elásticas','Barre de traction':'Barra de dominadas',
    'Salle complète':'Gimnasio completo','Activité quotidienne':'Actividad diaria','Sédentaire':'Sedentario','Légèrement actif':'Ligeramente activo',
    'Modérément actif':'Moderadamente activo','Très actif':'Muy activo','Enregistrer mon profil':'Guardar mi perfil',
    'Créer mon profil':'Crear mi perfil','Estimations générales, non médicales. Elles ne remplacent pas les conseils d’un professionnel.':'Estimaciones generales, no médicas. No sustituyen el consejo de un profesional.',
    'Langue de l’application':'Idioma de la aplicación','Français':'Francés','Anglais':'Inglés','Espagnol':'Español',
    'Personnaliser tes séries':'Personaliza tus series','Mode Tabata automatique':'Modo Tabata automático',
    'Désactive le bouton « Série terminée » : chaque intervalle valide automatiquement une série.':'Oculta el botón «Serie completada»: cada intervalo completa una serie automáticamente.',
    'Durée d’effort (secondes)':'Duración del esfuerzo (segundos)','Durée de repos (secondes)':'Duración del descanso (segundos)',
    'Mode manuel':'Modo manual','Mode Tabata':'Modo Tabata',
    'SESSION EN COURS':'SESIÓN EN CURSO','Entraînement':'Entrenamiento','Quitter la séance':'Salir de la sesión',
    'Désactiver les sons':'Desactivar sonidos','Activer les sons':'Activar sonidos','Désactiver le guidage vocal':'Desactivar guía por voz',
    'Activer le guidage vocal':'Activar guía por voz','Alertes sonores':'Avisos sonoros','Guidage vocal':'Guía por voz',
    'Plein écran':'Pantalla completa','Quitter le plein écran':'Salir de pantalla completa','Passer en plein écran':'Activar pantalla completa',
    'DÉMONSTRATION À VENIR':'DEMO PRÓXIMAMENTE','Consignes':'Instrucciones','Modifier':'Editar','TEMPS DE REPOS':'TIEMPO DE DESCANSO',
    'EFFORT':'ESFUERZO','REPOS':'DESCANSO','PRÊT':'LISTO','Démarrer':'Empezar','Pause':'Pausa','Relancer':'Reiniciar','Passer':'Saltar',
    'SÉRIE TERMINÉE':'SERIE COMPLETADA','TERMINER LA SÉANCE':'TERMINAR SESIÓN','ENREGISTRER LA SÉANCE':'GUARDAR SESIÓN',
    'EXERCICE SUIVANT':'SIGUIENTE EJERCICIO','Exercice terminé':'Ejercicio completado','Série à effectuer':'Serie pendiente',
    'série validée':'serie completada','séries validées':'series completadas','répétitions':'repeticiones','Répétitions':'Repeticiones',
    'Charge (kg)':'Peso (kg)','Tes séries':'Tus series','PERSONNALISER':'PERSONALIZAR','Enregistrer':'Guardar',
    'TECHNIQUE & CONSEILS':'TÉCNICA Y CONSEJOS','Aucune consigne détaillée n’est renseignée pour cet exercice.':'No hay instrucciones detalladas para este ejercicio.',
    'Conseil':'Consejo','Compris':'Entendido','Exercice suivant : ':'Siguiente ejercicio: ','Plus que dix secondes.':'Quedan diez segundos.',
    'Repos terminé. À toi de jouer.':'Descanso terminado. ¡A por ello!','Série terminée. Temps de repos.':'Serie completada. Tiempo de descanso.',
    'Dernier exercice terminé.':'Último ejercicio completado.','Exercice terminé. Passe au suivant.':'Ejercicio completado. Pasa al siguiente.',
    'Démarrer Tabata':'INICIAR TABATA','SÉANCE TERMINÉE':'SESIÓN COMPLETADA','Série':'Serie','exercice':'ejercicio',
    'Démonstration de l’exercice':'Demostración del ejercicio','Modifier les séries':'Editar series',
    'ORGANISATION PERSONNELLE':'ORGANIZACIÓN PERSONAL','Mon agenda':'Mi agenda',
    'Planifie tes entraînements et tes repas, puis retrouve ce que tu as réellement accompli.':'Planifica tus entrenamientos y comidas y revisa lo que has completado.',
    'VUE HEBDOMADAIRE':'VISTA SEMANAL','Semaine précédente':'Semana anterior','Aujourd’hui':'Hoy','Semaine suivante':'Semana siguiente',
    'Lun':'Lun','Mar':'Mar','Mer':'Mié','Jeu':'Jue','Ven':'Vie','Sam':'Sáb','Dim':'Dom',
    'Sport':'Deporte','Repas':'Comida','séances prévues':'sesiones previstas','séances terminées':'sesiones completadas',
    'repas prévus':'comidas previstas','repas consommés':'comidas consumidas','AUJOURD’HUI':'HOY','JOUR PASSÉ':'DÍA PASADO','À VENIR':'PRÓXIMAMENTE',
    'Les journées passées sont consultables. Le planning n’est pas modifiable rétroactivement.':'Puedes consultar días pasados, pero no modificar su planificación.',
    'Planning prévu':'Planificado','Réalisé / consommé':'Completado / consumido','Aucune activité planifiée pour cette journée.':'No hay actividades previstas para este día.',
    'Les séances terminées et les repas confirmés apparaîtront ici.':'Aquí aparecerán los entrenamientos completados y las comidas confirmadas.',
    'Heure à définir':'Hora por definir','Réalisé':'Realizado','Partielle':'Parcial','Non réalisé':'No realizado','Planifié':'Planificado',
    'exercices':'ejercicios','Marquer comme consommé':'Marcar como consumido','Supprimer':'Eliminar','Terminée':'Completada',
    'Consommé':'Consumido','Valeurs nutritionnelles estimatives':'Valores nutricionales estimados',
    'Tu peux naviguer dans les semaines passées pour consulter ton historique et dans les semaines futures pour préparer ton programme.':'Puedes consultar el historial en semanas pasadas y planificar las futuras.',
    'Reprendre le planning de la semaine précédente':'Copiar el plan de la semana anterior','NOUVEL ÉVÉNEMENT':'NUEVO EVENTO',
    'MODIFIER LE PLANNING':'EDITAR PLAN','Planifier une séance':'Planificar entrenamiento','Planifier un repas':'Planificar comida',
    'Date':'Fecha','Heure':'Hora','Nom de la séance':'Nombre de la sesión','Générer une routine':'Generar rutina',
    'Exercices prévus':'Ejercicios previstos','Ajouter un exercice du catalogue…':'Añadir un ejercicio del catálogo…',
    'Notes (facultatif)':'Notas (opcional)','Ex. : séance légère, travailler la technique…':'Ej.: sesión suave, trabajar la técnica…',
    'Choisir une idée de repas':'Elegir una idea de comida','Repas personnalisé':'Comida personalizada','Nom du repas':'Nombre de la comida',
    'Moment de la journée':'Momento del día','Calories':'Calorías','Protéines (g)':'Proteínas (g)','Glucides (g)':'Carbohidratos (g)','Lipides (g)':'Grasas (g)',
    'Annuler':'Cancelar','Planification enregistrée.':'Plan guardado.','Ajoute au moins un exercice à cette séance.':'Añade al menos un ejercicio a esta sesión.',
    'Donne un nom à ton repas.':'Pon un nombre a tu comida.','Tu peux planifier uniquement aujourd’hui ou une date future.':'Solo puedes planificar hoy o una fecha futura.',
    'Cet exercice est déjà dans la séance.':'Este ejercicio ya está en la sesión.',
    'Aucun événement à copier depuis la semaine précédente.':'No hay eventos que copiar de la semana anterior.',
    'NUTRITION INTELLIGENTE':'NUTRICIÓN INTELIGENTE',
    'Photographie ton assiette : l’IA identifie les aliments et estime les portions et les macronutriments.':'Fotografía tu plato: la IA identifica los alimentos y estima las porciones y los macronutrientes.',
    'Ajoute une photo de ton plat':'Añade una foto de tu plato',
    'Pour de meilleurs résultats, prends la photo au-dessus de l’assiette, avec une bonne lumière.':'Para mejores resultados, fotografía el plato desde arriba y con buena luz.',
    'Prendre une photo':'Hacer una foto','Choisir dans ma galerie':'Elegir de la galería','Changer la photo':'Cambiar foto',
    'Estimation indicative.':'Estimación orientativa.','Le service IA n’est pas encore configuré. La connexion Supabase doit être activée avant de lancer une analyse.':'El servicio de IA aún no está configurado. Debes conectar Supabase para analizar.',
    'L’analyse n’a pas abouti. Réessaie dans quelques instants.':'El análisis ha fallado. Inténtalo de nuevo en unos instantes.',
    'Aucun aliment n’a pu être identifié. Essaie une photo plus nette, prise au-dessus de l’assiette.':'No se han identificado alimentos. Prueba una foto más nítida tomada desde arriba.',
    'Analyser mon plat':'Analizar mi plato','Analyse en cours…':'Analizando…','L’analyse peut prendre quelques secondes. Garde cette fenêtre ouverte.':'El análisis puede tardar unos segundos. Mantén esta ventana abierta.',
    'RÉSULTAT DE L’ANALYSE':'RESULTADO DEL ANÁLISIS','Vérifie ton repas':'Revisa tu comida','≈ Estimation':'≈ Estimación',
    'Type de repas':'Tipo de comida','Aliments détectés':'Alimentos detectados','élément':'elemento','éléments':'elementos',
    'Quantité estimée':'Cantidad estimada','Ajouter un ingrédient manuellement':'Añadir un ingrediente manualmente',
    'Nouvel ingrédient':'Nuevo ingrediente','Nom de l’aliment':'Nombre del alimento','Quantité (g)':'Cantidad (g)',
    'Ajouter cet aliment':'Añadir este alimento','À vérifier':'Revisar','TOTAL ESTIMÉ DU REPAS':'TOTAL ESTIMADO DE LA COMIDA',
    'Confirmer et ajouter':'Confirmar y añadir','Reprendre':'Reintentar','Le scanner photo est intégré, mais l’analyse IA attend la configuration du service sécurisé Supabase.':'El escáner está integrado, pero el análisis IA requiere configurar el servicio seguro de Supabase.',
    'La photo est trop volumineuse. Choisis une image de moins de 12 Mo.':'La foto es demasiado grande. Elige una imagen de menos de 12 MB.',
    'Choisis un fichier image.':'Elige un archivo de imagen.','Cette photo ne peut pas être lue. Essaie un fichier JPG, PNG ou WEBP.':'No se puede leer esta foto. Prueba un archivo JPG, PNG o WEBP.',
    'Impossible de préparer cette image sur cet appareil.':'No se puede preparar esta imagen en este dispositivo.',
    'La compression de la photo a échoué. Essaie une autre image.':'No se pudo comprimir la foto. Prueba otra imagen.',
    'Impossible de lire la photo.':'No se puede leer la foto.','Une erreur est survenue pendant l’analyse.':'Se ha producido un error durante el análisis.',
    'Aliment':'Alimento','Mon repas':'Mi comida','Petit-déjeuner':'Desayuno','Déjeuner':'Comida','Dîner':'Cena','Collation':'Tentempié',
    'protéines':'proteínas','glucides':'carbohidratos','lipides':'grasas'
  }
};

const exerciseTranslations = {
  'push-up': {
    en: { name:'Push-ups', muscleGroup:'Chest, triceps, shoulders', instructions:['Place your hands slightly wider than shoulder-width.','Keep your body aligned from head to heels.','Lower with control, then push the floor away to rise.'], tips:'If needed, do push-ups on your knees or against a wall.' },
    es: { name:'Flexiones', muscleGroup:'Pecho, tríceps, hombros', instructions:['Coloca las manos un poco más separadas que los hombros.','Mantén el cuerpo alineado desde la cabeza hasta los talones.','Baja con control y empuja el suelo para subir.'], tips:'Si lo necesitas, haz flexiones con las rodillas apoyadas o contra una pared.' }
  },
  squat: {
    en: { name:'Bodyweight squat', muscleGroup:'Quadriceps, glutes', instructions:['Stand with your feet about shoulder-width apart.','Move your hips back and bend your knees.','Keep your torso steady and push through your feet to stand.'], tips:'Only lower as far as feels comfortable.' },
    es: { name:'Sentadilla con peso corporal', muscleGroup:'Cuádriceps, glúteos', instructions:['Coloca los pies aproximadamente a la anchura de los hombros.','Lleva las caderas hacia atrás y flexiona las rodillas.','Mantén el torso estable y empuja con los pies para subir.'], tips:'Baja solo hasta una profundidad cómoda.' }
  },
  plank: {
    en: { name:'Forearm plank', muscleGroup:'Abs, core', instructions:['Place your elbows directly below your shoulders.','Gently brace your abs and glutes.','Keep a straight line without arching your lower back.'], tips:'Place your knees down if holding the position becomes difficult.' },
    es: { name:'Plancha frontal', muscleGroup:'Abdominales, core', instructions:['Coloca los codos debajo de los hombros.','Activa suavemente los abdominales y los glúteos.','Mantén una línea estable sin arquear la espalda.'], tips:'Apoya las rodillas si te cuesta mantener la posición.' }
  },
  'dumbbell-row': {
    en: { name:'Dumbbell row', muscleGroup:'Back, biceps', instructions:['Hinge at the hips and keep your back neutral.','Pull the dumbbell toward your hip with your elbow close to your body.','Lower slowly and repeat.'], tips:'Choose a weight that lets you keep the movement controlled.' },
    es: { name:'Remo con mancuerna', muscleGroup:'Espalda, bíceps', instructions:['Inclina el torso manteniendo la espalda neutra.','Lleva la mancuerna hacia la cadera con el codo cerca del cuerpo.','Baja lentamente y repite.'], tips:'Elige un peso que te permita controlar el movimiento.' }
  },
  'band-pull-apart': {
    en: { name:'Resistance band pull-apart', muscleGroup:'Rear delts, upper back', instructions:['Hold the band in front of you with your arms extended but relaxed.','Pull your hands apart and squeeze your shoulder blades.','Return slowly to the starting position.'], tips:'Reduce the tension if you need to compensate with your back.' },
    es: { name:'Aperturas con banda elástica', muscleGroup:'Deltoides posteriores, espalda alta', instructions:['Sujeta la banda frente a ti con los brazos extendidos y relajados.','Separa las manos mientras juntas los omóplatos.','Vuelve lentamente a la posición inicial.'], tips:'Reduce la tensión si tienes que compensar con la espalda.' }
  },
  'jumping-jacks': {
    en: { name:'Jumping jacks', muscleGroup:'Cardio, full body', instructions:['Start with your feet together and arms by your sides.','Jump your feet apart while raising your arms.','Return softly and continue at a comfortable pace.'], tips:'Low-impact option: step side to side while raising your arms.' },
    es: { name:'Saltos de tijera', muscleGroup:'Cardio, cuerpo completo', instructions:['Empieza con los pies juntos y los brazos a los lados.','Salta separando las piernas mientras elevas los brazos.','Vuelve suavemente y continúa a un ritmo cómodo.'], tips:'Opción sin salto: da pasos laterales alternos mientras elevas los brazos.' }
  }
};

const mealTranslations = {
  en: { 'Petit-déjeuner':'Breakfast','Déjeuner':'Lunch','Dîner':'Dinner','Collation':'Snack' },
  es: { 'Petit-déjeuner':'Desayuno','Déjeuner':'Comida','Dîner':'Cena','Collation':'Tentempié' }
};


Object.assign(dictionaries.en, {
  'Comment t’appeler ?':'What should we call you?',
  'Bouton « Série terminée »':'“Set complete” button',
  'Afficher le bouton de validation manuelle':'Show the manual completion button',
  'Chaque intervalle d’effort valide automatiquement une série. Le sifflet signale les transitions.':'Each work interval automatically completes a set. The whistle signals each transition.',
  'Exercice précédent':'Previous exercise',
  'Réinitialiser le minuteur':'Reset timer',
  'Retirer 15 secondes':'Subtract 15 seconds',
  'Ajouter 15 secondes':'Add 15 seconds',
  'Fermer':'Close',
  'Guidage vocal activé.':'Voice guidance enabled.',
  'SÉRIES':'SETS',
  'Série':'Set',
  'Séries':'Sets',
  'Exercice':'Exercise',
  'Français':'French',
  'Anglais':'English',
  'Espagnol':'Spanish',
  'Démonstration':'DEMO',
  'Poids':'Weight'
});
Object.assign(dictionaries.es, {
  'Comment t’appeler ?':'¿Cómo te llamamos?',
  'Bouton « Série terminée »':'Botón «Serie completada»',
  'Afficher le bouton de validation manuelle':'Mostrar el botón de confirmación manual',
  'Chaque intervalle d’effort valide automatiquement une série. Le sifflet signale les transitions.':'Cada intervalo de esfuerzo completa una serie automáticamente. El silbato señala cada transición.',
  'Exercice précédent':'Ejercicio anterior',
  'Réinitialiser le minuteur':'Reiniciar temporizador',
  'Retirer 15 secondes':'Quitar 15 segundos',
  'Ajouter 15 secondes':'Añadir 15 segundos',
  'Fermer':'Cerrar',
  'Guidage vocal activé.':'Guía por voz activada.',
  'SÉRIES':'SERIES',
  'Série':'Serie',
  'Séries':'Series',
  'Exercice':'Ejercicio',
  'Français':'Francés',
  'Anglais':'Inglés',
  'Espagnol':'Español',
  'Démonstration':'DEMO',
  'Poids':'Peso'
});

const localizedMealContent = {
  'breakfast-1': {
    en: { name:'Skyr, oats & fruit bowl', ingredients:['Skyr or high-protein yogurt','Rolled oats','Berries or banana','A few nuts'] },
    es: { name:'Bol de skyr, avena y fruta', ingredients:['Skyr o yogur alto en proteínas','Copos de avena','Frutos rojos o plátano','Unos frutos secos'] }
  },
  'lunch-1': {
    en: { name:'Chicken, rice & vegetables', ingredients:['Chicken or tofu','Rice','Broccoli and carrots','Olive oil, lemon and herbs'] },
    es: { name:'Pollo, arroz y verduras', ingredients:['Pollo o tofu','Arroz','Brócoli y zanahorias','Aceite de oliva, limón y hierbas'] }
  },
  'dinner-1': {
    en: { name:'Salmon, potatoes & salad', ingredients:['Salmon or chickpeas','Potatoes','Green salad','Lemon yogurt'] },
    es: { name:'Salmón, patatas y ensalada', ingredients:['Salmón o garbanzos','Patatas','Ensalada verde','Yogur al limón'] }
  },
  'snack-1': {
    en: { name:'Peanut butter & fruit toast', ingredients:['Wholegrain bread','Peanut butter','Apple or pear'] },
    es: { name:'Tostada de crema de cacahuete y fruta', ingredients:['Pan integral','Crema de cacahuete','Manzana o pera'] }
  },
  'breakfast-2': {
    en: { name:'Egg & avocado toast', ingredients:['Wholegrain bread','Eggs','Avocado','Cherry tomatoes'] },
    es: { name:'Tostadas de huevo y aguacate', ingredients:['Pan integral','Huevos','Aguacate','Tomates cherry'] }
  },
  'lunch-2': {
    en: { name:'Quinoa, feta & chickpea bowl', ingredients:['Quinoa','Chickpeas','Feta','Cucumber and tomato'] },
    es: { name:'Bowl de quinoa, feta y garbanzos', ingredients:['Quinoa','Garbanzos','Feta','Pepino y tomate'] }
  },
  'dinner-2': {
    en: { name:'Spinach omelette & potatoes', ingredients:['Eggs','Spinach','Potatoes','Cream cheese'] },
    es: { name:'Tortilla de espinacas y patatas', ingredients:['Huevos','Espinacas','Patatas','Queso fresco'] }
  },
  'snack-2': {
    en: { name:'Cottage cheese, honey & almonds', ingredients:['Cottage cheese','Honey','Almonds','Cinnamon'] },
    es: { name:'Queso fresco batido, miel y almendras', ingredients:['Queso fresco batido','Miel','Almendras','Canela'] }
  },
  'breakfast-3': {
    en: { name:'Apple & cinnamon porridge', ingredients:['Oats','Milk','Apple','Chia seeds'] },
    es: { name:'Gachas de avena con manzana y canela', ingredients:['Copos de avena','Leche','Manzana','Semillas de chía'] }
  },
  'lunch-3': {
    en: { name:'Turkey & salad wrap', ingredients:['Wholegrain wrap','Turkey','Lettuce','Carrots and yogurt'] },
    es: { name:'Wrap de pavo y verduras frescas', ingredients:['Tortilla integral','Pavo','Lechuga','Zanahorias y yogur'] }
  },
  'dinner-3': {
    en: { name:'Stir-fried tofu, noodles & vegetables', ingredients:['Tofu','Noodles','Pepper and zucchini','Soy sauce'] },
    es: { name:'Tofu salteado, noodles y verduras', ingredients:['Tofu','Fideos','Pimiento y calabacín','Salsa de soja'] }
  },
  'snack-3': {
    en: { name:'Hummus & vegetable sticks', ingredients:['Hummus','Carrot','Cucumber','Pita bread'] },
    es: { name:'Hummus y bastones de verduras', ingredients:['Hummus','Zanahoria','Pepino','Pan de pita'] }
  }
};


Object.assign(dictionaries.en, {
  'KCAL / JOUR (EST.)':'KCAL / DAY (EST.)',
  'macros':'macros',
  'JPG, PNG ou WEBP · 12 Mo maximum':'JPG, PNG or WEBP · 12 MB maximum',
  'Une photo ne révèle pas toujours le poids exact, l’huile, les sauces ou les ingrédients cachés. Les résultats seront à vérifier et à corriger avant l’ajout.':'A photo cannot always reveal exact weight, oil, sauces or hidden ingredients. Review and correct the results before adding them.',
  'Ces chiffres restent approximatifs, même après correction des portions. Vérifie les aliments, les quantités et les matières grasses avant de confirmer.':'These figures remain estimates, even after portion corrections. Review the foods, quantities and fats before confirming.',
  'Cette photo ne peut pas être lue. Essaie un fichier JPG, PNG ou WEBP.':'This photo cannot be read. Try a JPG, PNG or WEBP file.',
  'Impossible de préparer cette image sur cet appareil.':'Could not prepare this image on this device.',
  'La compression de la photo a échoué. Essaie une autre image.':'Photo compression failed. Try another image.',
  'Impossible de lire la photo.':'Could not read the photo.',
  'Événement(s) copié(s) dans cette semaine.':'event(s) copied to this week.',
  'Aucun événement à copier depuis la semaine précédente.':'There are no events to copy from the previous week.',
  'Les événements de la semaine précédente sont déjà présents ou concernent des jours passés.':'Last week’s events are already present or fall on past days.',
  'Cet exercice est déjà dans la séance.':'This exercise is already in the workout.',
  'Tu peux planifier uniquement aujourd’hui ou une date future.':'You can only plan today or a future date.',
  'Ajoute au moins un exercice à cette séance.':'Add at least one exercise to this workout.',
  'Donne un nom à ton repas.':'Give your meal a name.',
  'Planning enregistré.':'Plan saved.',
  'événement(s) copié(s) dans cette semaine.':'event(s) copied to this week.',
  'Ces valeurs sont prévisionnelles et ne seront pas comptées comme consommées avant validation du repas.':'These values are planned and will not count as eaten until you confirm the meal.',
  'STRENGTH':'STRENGTH','CORE':'CORE','CARDIO':'CARDIO'
});
Object.assign(dictionaries.es, {
  'KCAL / JOUR (EST.)':'KCAL / DÍA (EST.)',
  'macros':'macros',
  'JPG, PNG ou WEBP · 12 Mo maximum':'JPG, PNG o WEBP · 12 MB máximo',
  'Une photo ne révèle pas toujours le poids exact, l’huile, les sauces ou les ingrédients cachés. Les résultats seront à vérifier et à corriger avant l’ajout.':'Una foto no siempre revela el peso exacto, el aceite, las salsas o los ingredientes ocultos. Revisa y corrige los resultados antes de añadirlos.',
  'Ces chiffres restent approximatifs, même après correction des portions. Vérifie les aliments, les quantités et les matières grasses avant de confirmer.':'Estas cifras siguen siendo aproximadas incluso después de corregir las porciones. Revisa los alimentos, las cantidades y las grasas antes de confirmar.',
  'Cette photo ne peut pas être lue. Essaie un fichier JPG, PNG ou WEBP.':'No se puede leer esta foto. Prueba un archivo JPG, PNG o WEBP.',
  'Impossible de préparer cette image sur cet appareil.':'No se puede preparar esta imagen en este dispositivo.',
  'La compression de la photo a échoué. Essaie une autre image.':'No se pudo comprimir la foto. Prueba otra imagen.',
  'Impossible de lire la photo.':'No se puede leer la foto.',
  'Aucun événement à copier depuis la semaine précédente.':'No hay eventos que copiar de la semana anterior.',
  'Les événements de la semaine précédente sont déjà présents ou concernent des jours passés.':'Los eventos de la semana anterior ya existen o corresponden a días pasados.',
  'Cet exercice est déjà dans la séance.':'Este ejercicio ya está en la sesión.',
  'Tu peux planifier uniquement aujourd’hui ou une date future.':'Solo puedes planificar hoy o una fecha futura.',
  'Ajoute au moins un exercice à cette séance.':'Añade al menos un ejercicio a esta sesión.',
  'Donne un nom à ton repas.':'Pon un nombre a tu comida.',
  'Planning enregistré.':'Plan guardado.',
  'événement(s) copié(s) dans cette semaine.':'evento(s) copiado(s) a esta semana.',
  'Ces valeurs sont prévisionnelles et ne seront pas comptées comme consommées avant validation du repas.':'Estos valores son previstos y no contarán como consumidos hasta que confirmes la comida.',
  'STRENGTH':'FUERZA','CORE':'CORE','CARDIO':'CARDIO'
});


Object.assign(dictionaries.en, {
  'VOIX':'VOICE',
  'Séance full body':'Full body workout',
  'Séance à la maison':'At-home workout',
  'Séance avec matériel':'Workout with equipment',
  'Aperçu du repas à analyser':'Preview of the meal to analyze',
  'Nom de l’aliment':'Food name'
});
Object.assign(dictionaries.es, {
  'VOIX':'VOZ',
  'Séance full body':'Entrenamiento de cuerpo completo',
  'Séance à la maison':'Entrenamiento en casa',
  'Séance avec matériel':'Entrenamiento con equipamiento',
  'Aperçu du repas à analyser':'Vista previa de la comida que se va a analizar',
  'Nom de l’aliment':'Nombre del alimento'
});

export function t(value, locale = 'fr') {
  if (!value || locale === 'fr') return value;
  return dictionaries[locale]?.[value] || value;
}

export function localizeExercise(exercise, locale = 'fr') {
  if (locale === 'fr') return exercise;
  const translated = exerciseTranslations[exercise.id]?.[locale];
  if (!translated) return exercise;
  return { ...exercise, ...translated };
}

export function localizeMeal(meal, locale = 'fr') {
  if (locale === 'fr') return meal;
  const translated = localizedMealContent[meal.id]?.[locale] || {};
  return { ...meal, ...translated, type: mealTranslations[locale]?.[meal.type] || meal.type };
}

export function localeTag(locale = 'fr') {
  return locale === 'es' ? 'es-ES' : locale === 'en' ? 'en-GB' : 'fr-FR';
}

Object.assign(dictionaries.en, {
  'TON PROFIL':'YOUR PROFILE',
  'prot.':'protein',
  'gluc.':'carbs',
  'lip.':'fat'
});
Object.assign(dictionaries.es, {
  'TON PROFIL':'TU PERFIL',
  'prot.':'prot.',
  'gluc.':'carbohidratos',
  'lip.':'grasas'
});


Object.assign(dictionaries.en, {
  'Origine non autorisée.':'Origin not allowed.',
  'Méthode non autorisée.':'Method not allowed.',
  'La photo est trop volumineuse.':'The photo is too large.',
  'Le service d’analyse IA n’est pas configuré.':'The AI analysis service is not configured.',
  'Requête invalide.':'Invalid request.',
  'Format de photo invalide ou fichier trop volumineux.':'Invalid photo format or file too large.',
  'Le service de limitation d’usage n’est pas configuré.':'The usage-limiting service is not configured.',
  'Impossible de vérifier la limite d’analyses. Réessaie plus tard.':'Could not check the analysis limit. Please try again later.',
  'Le contrôle de quota n’est pas encore installé dans Supabase.':'The quota check has not yet been installed in Supabase.',
  'Tu as atteint la limite de 8 analyses par tranche de 10 minutes. Réessaie un peu plus tard.':'You have reached the limit of 8 scans per 10 minutes. Please try again later.',
  'Impossible de joindre le service IA. Réessaie dans un instant.':'Could not reach the AI service. Please try again shortly.',
  'Le service IA est temporairement très sollicité. Réessaie plus tard.':'The AI service is temporarily busy. Please try again later.',
  'L’analyse n’a pas abouti. Réessaie avec une autre photo.':'Analysis failed. Please try another photo.',
  'La réponse du service IA est illisible.':'The AI service response could not be read.',
  'Le service IA n’a pas fourni de résultat exploitable.':'The AI service did not return a usable result.',
  'Je n’arrive pas à identifier le repas. ':'I could not identify the meal: ',
  'protéines':'protein',
  'glucides':'carbohydrates',
  'lipides':'fat'
});
Object.assign(dictionaries.es, {
  'Origine non autorisée.':'Origen no autorizado.',
  'Méthode non autorisée.':'Método no permitido.',
  'La photo est trop volumineuse.':'La foto es demasiado grande.',
  'Le service d’analyse IA n’est pas configuré.':'El servicio de análisis con IA no está configurado.',
  'Requête invalide.':'Solicitud no válida.',
  'Format de photo invalide ou fichier trop volumineux.':'Formato de foto no válido o archivo demasiado grande.',
  'Le service de limitation d’usage n’est pas configuré.':'El servicio de limitación de uso no está configurado.',
  'Impossible de vérifier la limite d’analyses. Réessaie plus tard.':'No se pudo comprobar el límite de análisis. Inténtalo más tarde.',
  'Le contrôle de quota n’est pas encore installé dans Supabase.':'El control de cuota aún no está instalado en Supabase.',
  'Tu as atteint la limite de 8 analyses par tranche de 10 minutes. Réessaie un peu plus tard.':'Has alcanzado el límite de 8 análisis cada 10 minutos. Inténtalo más tarde.',
  'Impossible de joindre le service IA. Réessaie dans un instant.':'No se pudo conectar con el servicio de IA. Inténtalo de nuevo en breve.',
  'Le service IA est temporairement très sollicité. Réessaie plus tard.':'El servicio de IA está temporalmente ocupado. Inténtalo más tarde.',
  'L’analyse n’a pas abouti. Réessaie avec une autre photo.':'El análisis ha fallado. Prueba con otra foto.',
  'La réponse du service IA est illisible.':'No se ha podido leer la respuesta del servicio de IA.',
  'Le service IA n’a pas fourni de résultat exploitable.':'El servicio de IA no ha devuelto un resultado utilizable.',
  'Je n’arrive pas à identifier le repas. ':'No puedo identificar la comida: ',
  'protéines':'proteínas',
  'glucides':'carbohidratos',
  'lipides':'grasas'
});

Object.assign(dictionaries.en, {
  'Séance libre':'Open workout'
});
Object.assign(dictionaries.es, {
  'Séance libre':'Entrenamiento libre'
});

Object.assign(dictionaries.en, {
  'Son personnalisé':'Custom sound',
  'Le son enregistré sur cet appareil n’a pas pu être chargé.':'The sound saved on this device could not be loaded.',
  'Choisis un fichier audio MP3, WAV, M4A ou OGG.':'Choose an MP3, WAV, M4A or OGG audio file.',
  'Le fichier audio doit faire 10 Mo maximum.':'The audio file must be 10 MB or smaller.',
  'Impossible d’enregistrer ce son sur cet appareil.':'Could not save this sound on this device.',
  'Impossible de restaurer le sifflet de football.':'Could not restore the football whistle.',
  'Son des alertes':'Alert sound',
  'Son utilisé':'Sound in use',
  'Sifflet de football (par défaut)':'Football referee whistle (default)',
  'Choisir un fichier audio depuis le téléphone':'Choose an audio file from your phone',
  'Choisir un son':'Choose a sound',
  'Écouter':'Preview',
  'Sifflet par défaut':'Default whistle',
  'MP3, WAV, M4A ou OGG · 10 Mo max. Conservé uniquement sur cet appareil.':'MP3, WAV, M4A or OGG · 10 MB max. Saved only on this device.'
});
Object.assign(dictionaries.es, {
  'Son personnalisé':'Sonido personalizado',
  'Le son enregistré sur cet appareil n’a pas pu être chargé.':'No se pudo cargar el sonido guardado en este dispositivo.',
  'Choisis un fichier audio MP3, WAV, M4A ou OGG.':'Elige un archivo de audio MP3, WAV, M4A u OGG.',
  'Le fichier audio doit faire 10 Mo maximum.':'El archivo de audio debe tener un máximo de 10 MB.',
  'Impossible d’enregistrer ce son sur cet appareil.':'No se pudo guardar este sonido en este dispositivo.',
  'Impossible de restaurer le sifflet de football.':'No se pudo restaurar el silbato de fútbol.',
  'Son des alertes':'Sonido de las alertas',
  'Son utilisé':'Sonido actual',
  'Sifflet de football (par défaut)':'Silbato de árbitro de fútbol (predeterminado)',
  'Choisir un fichier audio depuis le téléphone':'Elegir un archivo de audio del teléfono',
  'Choisir un son':'Elegir un sonido',
  'Écouter':'Escuchar',
  'Sifflet par défaut':'Silbato predeterminado',
  'MP3, WAV, M4A ou OGG · 10 Mo max. Conservé uniquement sur cet appareil.':'MP3, WAV, M4A u OGG · Máx. 10 MB. Se guarda solo en este dispositivo.'
});

Object.assign(dictionaries.en, {
  'Le stockage audio local n’est pas disponible dans ce navigateur.':'Local audio storage is not available in this browser.',
  'Impossible d’ouvrir le stockage audio local.':'Could not open local audio storage.',
  'Le stockage audio est bloqué par un autre onglet FitFlow.':'Audio storage is blocked by another FitFlow tab.',
  'Impossible d’enregistrer ce son.':'Could not save this sound.',
  'Enregistrement audio interrompu.':'Audio saving was interrupted.',
  'Impossible de lire le son enregistré.':'Could not read the saved sound.',
  'Impossible de supprimer le son personnalisé.':'Could not remove the custom sound.',
  'Suppression audio interrompue.':'Audio removal was interrupted.'
});
Object.assign(dictionaries.es, {
  'Le stockage audio local n’est pas disponible dans ce navigateur.':'El almacenamiento de audio local no está disponible en este navegador.',
  'Impossible d’ouvrir le stockage audio local.':'No se pudo abrir el almacenamiento de audio local.',
  'Le stockage audio est bloqué par un autre onglet FitFlow.':'Otra pestaña de FitFlow está bloqueando el almacenamiento de audio.',
  'Impossible d’enregistrer ce son.':'No se pudo guardar este sonido.',
  'Enregistrement audio interrompu.':'Se interrumpió el guardado del audio.',
  'Impossible de lire le son enregistré.':'No se pudo leer el sonido guardado.',
  'Impossible de supprimer le son personnalisé.':'No se pudo eliminar el sonido personalizado.',
  'Suppression audio interrompue.':'Se interrumpió la eliminación del audio.'
});


Object.assign(dictionaries.en, {
  'Photo de profil':'Profile photo',
  'Modifier la photo de profil':'Change profile photo',
  'Ajouter une photo':'Add a photo',
  'Ta photo de profil':'Your profile photo',
  'Choisir une photo':'Choose a photo',
  'Supprimer la photo':'Remove photo',
  'Photo carrée recadrée automatiquement · 10 Mo maximum · conservée sur cet appareil.':'Square photo cropped automatically · 10 MB max · saved on this device.',
  'La photo doit faire 10 Mo maximum.':'The photo must be 10 MB or smaller.',
  'Impossible de préparer cette photo sur cet appareil.':'Could not prepare this photo on this device.',
  'Ouvrir la démonstration de l’exercice':'Open exercise demo',
  'DÉMONSTRATION':'DEMO',
  'Fermer la démonstration':'Close demo',
  'Voir la démonstration':'View demo',
  'Temps de travail':'Work interval',
  'Temps de récupération':'Rest interval',
  'Réinitialiser le minuteur':'Reset timer'
});
Object.assign(dictionaries.es, {
  'Photo de profil':'Foto de perfil',
  'Modifier la photo de profil':'Cambiar foto de perfil',
  'Ajouter une photo':'Añadir una foto',
  'Ta photo de profil':'Tu foto de perfil',
  'Choisir une photo':'Elegir una foto',
  'Supprimer la photo':'Eliminar foto',
  'Photo carrée recadrée automatiquement · 10 Mo maximum · conservée sur cet appareil.':'Foto cuadrada recortada automáticamente · Máx. 10 MB · guardada en este dispositivo.',
  'La photo doit faire 10 Mo maximum.':'La foto debe tener un máximo de 10 MB.',
  'Impossible de préparer cette photo sur cet appareil.':'No se pudo preparar esta foto en este dispositivo.',
  'Ouvrir la démonstration de l’exercice':'Abrir demostración del ejercicio',
  'DÉMONSTRATION':'DEMOSTRACIÓN',
  'Fermer la démonstration':'Cerrar demostración',
  'Voir la démonstration':'Ver demostración',
  'Temps de travail':'Tiempo de trabajo',
  'Temps de récupération':'Tiempo de descanso',
  'Réinitialiser le minuteur':'Reiniciar temporizador'
});

Object.assign(dictionaries.en, {
  'Choisis un fichier image.':'Choose an image file.',
  'Cette image ne peut pas être ouverte.':'This image could not be opened.'
});
Object.assign(dictionaries.es, {
  'Choisis un fichier image.':'Elige un archivo de imagen.',
  'Cette image ne peut pas être ouverte.':'No se pudo abrir esta imagen.'
});


Object.assign(dictionaries.en, {
  'Bonjour':'Hello',
  'Bienvenue':'Welcome',
  'Cette semaine':'This week',
  'SUIVI HEBDOMADAIRE':'WEEKLY PROGRESS',
  'Aperçu des entraînements':'Workout overview',
  'TON ACTIVITÉ':'YOUR ACTIVITY',
  'RÉALISÉES':'COMPLETED',
  'séance(s)':'workout(s)',
  'des séances planifiées terminées':'of planned workouts completed',
  'Aucune séance planifiée cette semaine':'No workouts planned this week',
  'Terminées':'Completed',
  'Restantes':'Remaining',
  'Minutes actives':'Active minutes',
  'séance(s) partielle(s)':'partial workout(s)',
  'Progression du planning':'Plan progress',
  'Continue comme ça, tu avances vers ton objectif.':'Keep going, you are moving towards your goal.',
  'Toutes tes séances planifiées sont terminées.':'All your planned workouts are complete.',
  'Planifie tes séances dans l’agenda pour suivre ta progression.':'Schedule workouts in your calendar to track your progress.',
  'Démarrer maintenant':'Start now',
  'Séances au total':'Workouts overall',
  'kcal / jour estimées':'Estimated kcal / day',
  'Actives cette semaine':'Active this week',
  'Ouvrir mon agenda':'Open my calendar',
  'Voir mon agenda':'View my calendar',
  'ENTRAÎNEMENT':'WORKOUT',
  'EXERCICES':'EXERCISES',
  'SÉRIES':'SETS',
  'TEMPS RESTANT ESTIMÉ':'ESTIMATED TIME LEFT',
  'REPOS RESTANT ESTIMÉ':'ESTIMATED REST LEFT',
  'Reprendre':'Resume',
  'EFFORT':'WORK',
  'REPOS':'REST'
});
Object.assign(dictionaries.es, {
  'Bonjour':'Hola',
  'Bienvenue':'Bienvenido/a',
  'Cette semaine':'Esta semana',
  'SUIVI HEBDOMADAIRE':'PROGRESO SEMANAL',
  'Aperçu des entraînements':'Resumen de entrenamientos',
  'TON ACTIVITÉ':'TU ACTIVIDAD',
  'RÉALISÉES':'COMPLETADAS',
  'séance(s)':'entrenamiento(s)',
  'des séances planifiées terminées':'de los entrenamientos planificados completados',
  'Aucune séance planifiée cette semaine':'No hay entrenamientos planificados esta semana',
  'Terminées':'Completados',
  'Restantes':'Pendientes',
  'Minutes actives':'Minutos activos',
  'séance(s) partielle(s)':'entrenamiento(s) parcial(es)',
  'Progression du planning':'Progreso del plan',
  'Continue comme ça, tu avances vers ton objectif.':'Sigue así, estás avanzando hacia tu objetivo.',
  'Toutes tes séances planifiées sont terminées.':'Has completado todos los entrenamientos planificados.',
  'Planifie tes séances dans l’agenda pour suivre ta progression.':'Planifica tus entrenamientos en la agenda para seguir tu progreso.',
  'Démarrer maintenant':'Empezar ahora',
  'Séances au total':'Entrenamientos en total',
  'kcal / jour estimées':'Kcal estimadas / día',
  'Actives cette semaine':'Activas esta semana',
  'Ouvrir mon agenda':'Abrir mi agenda',
  'Voir mon agenda':'Ver mi agenda',
  'ENTRAÎNEMENT':'ENTRENAMIENTO',
  'EXERCICES':'EJERCICIOS',
  'SÉRIES':'SERIES',
  'TEMPS RESTANT ESTIMÉ':'TIEMPO RESTANTE ESTIMADO',
  'REPOS RESTANT ESTIMÉ':'DESCANSO RESTANTE ESTIMADO',
  'Reprendre':'Reanudar',
  'EFFORT':'ESFUERZO',
  'REPOS':'DESCANSO'
});


Object.assign(dictionaries.en, {
  'Bibliothèque':'Library','Bibliothèque d’exercices':'Exercise library','TON PLANNING':'YOUR WEEK','Voir le calendrier':'View calendar',
  'Calendrier de la semaine':'Weekly calendar','Entraînement':'Workout','Repas planifié':'Planned meal',
  'Profil sportif':'Athlete profile','Identifiant public':'Public username','3 à 24 caractères : lettres minuscules, chiffres, point, tiret ou tiret bas. Utilisé dans ton lien public.':'3–24 characters: lowercase letters, numbers, dot, dash or underscore. Used in your public profile link.',
  'Biographie':'Bio','Présente-toi en quelques mots…':'Introduce yourself in a few words…','Sports pratiqués':'Sports','Réseaux sociaux et liens':'Social networks and links','Site web':'Website',
  'Confidentialité du profil':'Profile privacy','Ton profil est privé par défaut. Choisis les informations qui pourront être affichées lorsque tu activeras le partage.':'Your profile is private by default. Choose which information can appear when you enable sharing.',
  'Privé':'Private','Visible uniquement par toi':'Only visible to you','Partageable':'Shareable','Partager certaines informations':'Share selected information',
  'Informations autorisées au partage':'Information allowed for sharing','Nom ou pseudonyme':'Name or nickname','Niveau sportif':'Fitness level','Nombre de séances':'Workout count','Temps d’activité':'Active time','Série de jours actifs':'Active-day streak',
  'Les données personnelles (email, âge, poids et taille) restent privées. Le partage public nécessite un compte FitFlow connecté. Les champs privés ne sont jamais publiés.':'Personal data (email, age, weight and height) stays private. Public sharing requires a FitFlow account. Private fields are never published.',
  'Compte FitFlow':'FitFlow account','Synchronisation cloud en attente':'Cloud sync pending','La base de données est prête. Ajoute les deux variables publiques Supabase dans GitHub Actions pour activer les comptes et les profils partageables.':'The database is ready. Add the two public Supabase variables in GitHub Actions to enable accounts and shareable profiles.',
  'Ne partage jamais une clé secret ou service_role : seule la clé publishable est utilisée dans le navigateur.':'Never share a secret or service_role key: only the publishable key is used in the browser.',
  'Un compte permet de retrouver ton profil personnel sur plusieurs appareils et d’activer un lien de profil public.':'An account lets you access your personal profile on multiple devices and enable a public profile link.',
  'Compte connecté':'Account connected','Ton profil personnel est synchronisé avec ton compte. Tu contrôles séparément les informations visibles sur ton lien public.':'Your personal profile is synced to your account. You separately control which information appears on your public link.',
  'Se déconnecter':'Sign out','Connexion':'Sign in','Créer un compte':'Create account','Adresse e-mail':'Email address','Mot de passe':'Password',
  'Connexion en cours…':'Signing in…','Créer mon compte':'Create account','Me connecter':'Sign in','Compte créé et connecté. Enregistre ton profil pour activer la synchronisation.':'Account created and signed in. Save your profile to enable sync.',
  'Vérifie ta boîte mail pour confirmer ton adresse, puis connecte-toi.':'Check your inbox to confirm your email, then sign in.',
  'Impossible de se connecter.':'Unable to sign in.','Connexion réussie. Ton profil en ligne est en cours de chargement.':'Signed in. Your online profile is loading.',
  'Tu es déconnecté de FitFlow.':'You are signed out of FitFlow.','Synchronisation cloud en attente':'Cloud sync pending',
  'Profil synchronisé. Il reste privé.':'Profile synced. It remains private.','Privé par défaut':'Private by default',
  'Le partage nécessite un compte FitFlow connecté.':'Sharing requires a signed-in FitFlow account.',
  'Site web':'Website','Musculation':'Strength training','Course à pied':'Running','Fitness':'Fitness','Yoga':'Yoga','Cyclisme':'Cycling',
  'Chargement du profil…':'Loading profile…','Profil indisponible':'Profile unavailable','Accueil FitFlow':'FitFlow home',
  'Profil partagé':'Shared profile','Sports pratiqués':'Sports','Niveau sportif':'Fitness level','Activité':'Activity','Séances':'Workouts','Minutes actives':'Active minutes','Jours consécutifs':'Consecutive days','Me retrouver':'Find me'
});
Object.assign(dictionaries.es, {
  'Bibliothèque':'Biblioteca','Bibliothèque d’exercices':'Biblioteca de ejercicios','TON PLANNING':'TU PLAN','Voir le calendrier':'Ver calendario',
  'Calendrier de la semaine':'Calendario semanal','Entraînement':'Entrenamiento','Repas planifié':'Comida planificada',
  'Profil sportif':'Perfil deportivo','Identifiant public':'Nombre de usuario público','3 à 24 caractères : lettres minuscules, chiffres, point, tiret ou tiret bas. Utilisé dans ton lien public.':'De 3 a 24 caracteres: letras minúsculas, números, punto, guion o guion bajo. Se usa en tu enlace público.',
  'Biographie':'Biografía','Présente-toi en quelques mots…':'Preséntate en pocas palabras…','Sports pratiqués':'Deportes','Réseaux sociaux et liens':'Redes sociales y enlaces','Site web':'Sitio web',
  'Confidentialité du profil':'Privacidad del perfil','Ton profil est privé par défaut. Choisis les informations qui pourront être affichées lorsque tu activeras le partage.':'Tu perfil es privado por defecto. Elige qué información se mostrará cuando actives el uso compartido.',
  'Privé':'Privado','Visible uniquement par toi':'Solo visible para ti','Partageable':'Compartible','Partager certaines informations':'Compartir información seleccionada',
  'Informations autorisées au partage':'Información permitida para compartir','Nom ou pseudonyme':'Nombre o alias','Niveau sportif':'Nivel deportivo','Nombre de séances':'Número de entrenamientos','Temps d’activité':'Tiempo de actividad','Série de jours actifs':'Racha de días activos',
  'Les données personnelles (email, âge, poids et taille) restent privées. Le partage public nécessite un compte FitFlow connecté. Les champs privés ne sont jamais publiés.':'Los datos personales (correo, edad, peso y altura) permanecen privados. Compartir públicamente requiere una cuenta FitFlow. Los campos privados nunca se publican.',
  'Compte FitFlow':'Cuenta FitFlow','Synchronisation cloud en attente':'Sincronización en la nube pendiente','La base de données est prête. Ajoute les deux variables publiques Supabase dans GitHub Actions pour activer les comptes et les profils partageables.':'La base de datos está lista. Añade las dos variables públicas de Supabase en GitHub Actions para activar las cuentas y los perfiles compartibles.',
  'Ne partage jamais une clé secret ou service_role : seule la clé publishable est utilisée dans le navigateur.':'Nunca compartas una clave secreta o service_role: el navegador solo usa la clave publishable.',
  'Un compte permet de retrouver ton profil personnel sur plusieurs appareils et d’activer un lien de profil public.':'Una cuenta permite acceder a tu perfil personal desde varios dispositivos y activar un enlace de perfil público.',
  'Compte connecté':'Cuenta conectada','Ton profil personnel est synchronisé avec ton compte. Tu contrôles séparément les informations visibles sur ton lien public.':'Tu perfil personal se sincroniza con tu cuenta. Tú decides qué información aparece en tu enlace público.',
  'Se déconnecter':'Cerrar sesión','Connexion':'Iniciar sesión','Créer un compte':'Crear cuenta','Adresse e-mail':'Correo electrónico','Mot de passe':'Contraseña',
  'Connexion en cours…':'Conectando…','Créer mon compte':'Crear cuenta','Me connecter':'Iniciar sesión','Compte créé et connecté. Enregistre ton profil pour activer la synchronisation.':'Cuenta creada y sesión iniciada. Guarda el perfil para activar la sincronización.',
  'Vérifie ta boîte mail pour confirmer ton adresse, puis connecte-toi.':'Revisa tu correo para confirmar la dirección y luego inicia sesión.',
  'Impossible de se connecter.':'No se pudo iniciar sesión.','Connexion réussie. Ton profil en ligne est en cours de chargement.':'Sesión iniciada. Tu perfil en línea se está cargando.',
  'Tu es déconnecté de FitFlow.':'Has cerrado sesión en FitFlow.','Profil synchronisé. Il reste privé.':'Perfil sincronizado. Sigue siendo privado.',
  'Chargement du profil…':'Cargando perfil…','Profil indisponible':'Perfil no disponible','Accueil FitFlow':'Inicio de FitFlow',
  'Profil partagé':'Perfil compartido','Sports pratiqués':'Deportes','Niveau sportif':'Nivel deportivo','Activité':'Actividad','Séances':'Entrenamientos','Minutes actives':'Minutos activos','Jours consécutifs':'Días consecutivos','Me retrouver':'Encuéntrame',
  'Musculation':'Entrenamiento de fuerza','Course à pied':'Correr','Fitness':'Fitness','Yoga':'Yoga','Cyclisme':'Ciclismo'
});


Object.assign(dictionaries.en, {
  'Apparence':'Appearance',
  'Mode d’affichage':'Display mode',
  'Jour':'Light',
  'Nuit':'Dark',
  'Système':'System',
  'Le mode Système suit automatiquement le thème de ton appareil.':'System mode automatically follows your device theme.'
});
Object.assign(dictionaries.es, {
  'Apparence':'Apariencia',
  'Mode d’affichage':'Modo de visualización',
  'Jour':'Claro',
  'Nuit':'Oscuro',
  'Système':'Sistema',
  'Le mode Système suit automatiquement le thème de ton appareil.':'El modo Sistema sigue automáticamente el tema de tu dispositivo.'
});
