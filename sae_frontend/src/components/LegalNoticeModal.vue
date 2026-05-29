<script setup lang="ts">
/**
 * Modal displaying the application's legal notices, including editor information,
 * hosting details, intellectual property, GDPR compliance, cookies and contact.
 */
defineOptions({
  name: 'LegalNoticeModal',
})
import { ref } from 'vue'
import ModalComponent from '@/components/common/ModalComponent.vue'

const isOpen = ref(true)
const emit = defineEmits([
  /**
   * Emitted when the modal is closed.
   * @arg {boolean} false
   */
  'close',
])

function closeModal() {
  isOpen.value = false
  emit('close', false)
}
</script>

<template>
  <ModalComponent :isOpen="isOpen" size="xxxxl" @close="closeModal">
    <template #header>
      <div class="flex items-center gap-3">
        <h2 class="text-xl font-bold">Mentions légales</h2>
      </div>
    </template>

    <div class="px-10 py-10 max-h-[75vh] overflow-y-auto custom-scrollbar">
      <div
        class="grid grid-cols-1 lg:grid-cols-2 gap-x-16 gap-y-10 text-[13.5px] leading-[1.6] text-gray-800"
      >
        <div class="space-y-8">
          <section>
            <h3 class="font-bold mb-3 text-black">1. Éditeur de l’application</h3>
            <p>
              Nom de l’application : [Nom de ton projet]<br />
              Éditeur : Institut Universitaire de Technologie de [Ville / Université]<br />
              Adresse : [Adresse postale de l’IUT]<br />
              Téléphone : [Numéro de contact de l’IUT]<br />
              Email : [adresse de contact générique, ex. : scolarite@iut-[ville].fr]<br />
              Responsable de la publication : [Nom du directeur de l’IUT ou responsable légal]
            </p>
          </section>

          <section>
            <h3 class="font-bold mb-3 text-black">2. Hébergement</h3>
            <p>
              L’application est hébergée par :<br />
              [Nom de l’hébergeur (ex. OVH, Université, Serveur interne)]<br />
              Adresse : [Adresse de l’hébergeur]<br />
              Téléphone : [Numéro de l’hébergeur]
            </p>
          </section>

          <section>
            <h3 class="font-bold mb-3 text-black">3. Propriété intellectuelle</h3>
            <p class="text-justify">
              L’ensemble des contenus (textes, logos, icônes, interfaces, code, bases de données)
              présents dans l’application sont protégés par le droit d’auteur et restent la
              propriété exclusive de l’IUT de [Ville], sauf mention contraire. Toute reproduction,
              représentation, modification, publication, transmission, dénaturation, totale ou
              partielle du site ou de son contenu, par quelque procédé que ce soit, et sur quelque
              support que ce soit, est interdite sans autorisation préalable.
            </p>
          </section>

          <section>
            <h3 class="font-bold mb-3 text-black">
              4. Données personnelles et confidentialité (RGPD)
            </h3>
            <p class="mb-4">
              L’application [Nom du projet] collecte et traite des données personnelles dans le
              cadre de la gestion des cursus étudiants et du suivi de leur insertion
              professionnelle.
            </p>

            <p class="font-bold mb-1">Types de données collectées</p>
            <ul class="list-disc ml-5 mb-4 space-y-1">
              <li>Informations d’identité (nom, prénom, numéro étudiant)</li>
              <li>Données académiques (cursus suivi, résultats, parcours pédagogique)</li>
              <li>Données administratives (affectation, groupe, année d’études)</li>
              <li>
                Données liées à l’insertion professionnelle (emploi, stage, poursuite d’études)
              </li>
            </ul>

            <p class="font-bold mb-1">Finalités du traitement</p>
            <ul class="list-disc ml-5 mb-4 space-y-1">
              <li>Gestion administrative et pédagogique des cursus étudiants</li>
              <li>Suivi du parcours académique et professionnel des diplômés</li>
              <li>Communication entre étudiants, enseignants et administration</li>
              <li>Élaboration de statistiques internes à l’IUT</li>
            </ul>

            <p class="font-bold mb-1">Base légale</p>
            <p>Le traitement des données repose sur :</p>
            <ul class="list-disc ml-5 space-y-1">
              <li>
                La mission d’intérêt public confiée à l’IUT dans le cadre de l’enseignement
                supérieur
              </li>
              <li>
                L’intérêt légitime de l’établissement à assurer le suivi de l’insertion
                professionnelle
              </li>
            </ul>
          </section>
        </div>

        <div class="space-y-8">
          <section>
            <h3 class="font-bold mb-1 text-black">Durée de conservation</h3>
            <p>
              Les données sont conservées pendant une durée maximale de [X années après la
              diplomation], conformément aux obligations légales et aux besoins de suivi de
              l’insertion professionnelle.
            </p>
          </section>

          <section>
            <h3 class="font-bold mb-2 text-black">Droits des utilisateurs</h3>
            <p class="mb-2">
              Conformément au RGPD et à la loi "Informatique et Libertés", vous disposez des droits
              suivants :
            </p>
            <ul class="list-disc ml-5 mb-4 space-y-1">
              <li>Accès, rectification, suppression de vos données</li>
              <li>Opposition au traitement de vos données (dans les limites légales)</li>
              <li>Limitation du traitement</li>
              <li>Portabilité de vos données</li>
            </ul>
            <p>
              Vous pouvez exercer vos droits en contactant le Délégué à la Protection des Données
              (DPO) de l’Université :<br />
              Email : [adresse du DPO de l’université]<br />
              Adresse : [adresse du DPO]
            </p>
          </section>

          <section>
            <h3 class="font-bold mb-2 text-black">5. Cookies</h3>
            <p>
              L’application utilise uniquement des cookies techniques nécessaires à son
              fonctionnement. Aucun cookie de suivi publicitaire n’est utilisé.
            </p>
          </section>

          <section>
            <h3 class="font-bold mb-2 text-black">6. Limitation de responsabilité</h3>
            <p class="space-y-2">
              L’IUT de [Ville] met tout en œuvre pour assurer l’exactitude et la mise à jour des
              informations disponibles sur l’application. Toutefois, des erreurs ou omissions
              peuvent survenir.<br /><br />
              L’IUT ne saurait être tenu responsable d’une mauvaise utilisation de l’application ni
              des dommages directs ou indirects pouvant résulter de son utilisation.
            </p>
          </section>

          <section>
            <h3 class="font-bold mb-2 text-black">7. Contact</h3>
            <p>
              Pour toute question relative aux mentions légales ou à vos données personnelles, vous
              pouvez nous contacter :<br />
              Email : [contact]<br />
              Téléphone : [numéro]
            </p>
          </section>
        </div>
      </div>
    </div>
  </ModalComponent>
</template>
