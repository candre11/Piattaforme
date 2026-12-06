# RUNMATE

**Find your pace. Find your people.**

RUNMATE è un'applicazione web full-stack dedicata alla community dei runner, sviluppata nell'ambito del corso universitario di Piattaforme Software per il Web.

L'applicazione permette agli utenti di trovare compagni di corsa compatibili, creare e gestire Run Club, partecipare a eventi sportivi, registrare le proprie prestazioni e prendere parte a sfide individuali e collettive.

## Funzionalità

- Registrazione e autenticazione degli utenti.
- Dashboard con profilo sportivo personale.
- Pace Match: ricerca di runner compatibili.
- Creazione, ricerca e gestione dei Run Club.
- Iscrizione e abbandono dei club.
- Organizzazione di eventi e gestione delle partecipazioni.
- Controllo della disponibilità dei posti.
- Registrazione delle prestazioni sportive.
- Storico delle corse e statistiche personali.
- Classifiche per distanza, attività e passo medio.
- Creazione e partecipazione alle Challenge.
- Monitoraggio automatico dei progressi delle Challenge.

## Tecnologie utilizzate

### Backend

- Java 21
- Spring Boot 4.2
- Spring Security
- Spring Data JPA
- Hibernate ORM
- Jakarta Bean Validation
- H2 Database
- Maven
- JWT
- BCrypt

### Frontend

- Angular 22
- TypeScript
- HTML5
- CSS3
- RxJS
- Angular Router
- Angular Forms
- Angular Signals
- HttpClient

## Architettura

RUNMATE utilizza un'architettura a tre livelli:

1. Presentation Layer: frontend Angular.
2. Business Layer: backend Spring Boot.
3. Data Layer: database relazionale H2.

La comunicazione tra frontend e backend avviene mediante API REST, utilizzando il protocollo HTTP e il formato JSON.

Il backend è organizzato in Controller, Service, Repository, Entity, DTO e componenti di sicurezza.

## Requisiti di installazione

- Java Development Kit 21
- Node.js compatibile con Angular 22 (versione utilizzata nello sviluppo: 26.13.1)
- npm
- Git

Non è necessario installare separatamente Maven, Angular CLI o un server di database.

## Installazione

Clonare il repository:

```
git clone https://github.com/candre11/Piattaforme.git
cd Piattaforme
```

## Avvio del backend

Entrare nella cartella backend:

```
cd backend
```

Su macOS configurare Java 21 e la chiave JWT:

```
export JAVA_HOME=$(/usr/libexec/java_home -v 21)
export PATH="$JAVA_HOME/bin:$PATH"
export RUNMATE_JWT_SECRET=$(openssl rand -base64 32)
```

Avviare Spring Boot:

```
./mvnw spring-boot:run
```

Il backend sarà disponibile all'indirizzo:

http://localhost:8080

## Avvio del frontend

Aprire un secondo terminale nella cartella principale del progetto:

```
cd frontend
npm ci
npm start
```

Aprire nel browser:

http://localhost:4200

Il backend e il frontend devono essere entrambi in esecuzione.

## Database

RUNMATE utilizza H2 in modalità persistente su file.

Il database viene inizializzato automaticamente all'avvio dell'applicazione e conserva i dati tra esecuzioni successive.

I file del database locale non sono inclusi nel repository GitHub. Al primo avvio è possibile registrare un nuovo account attraverso l'interfaccia web.

## Algoritmo Pace Match

La compatibilità tra due runner è calcolata considerando quattro parametri:

| Parametro | Peso |
|---|---:|
| Passo medio dichiarato | 50% |
| Distanza preferita | 20% |
| Città | 20% |
| Livello di esperienza | 10% |

Il punteggio complessivo è espresso su una scala da 0 a 100. Vengono mostrati i runner con compatibilità almeno pari al 50%.

## Sicurezza

L'applicazione implementa:

- Autenticazione mediante JSON Web Token.
- Hashing delle password tramite BCrypt.
- Protezione degli endpoint REST.
- Autorizzazione delle operazioni individuali.
- Auth Guard per la navigazione Angular.
- HTTP Interceptor per l'invio automatico del JWT.
- Validazione dei dati in ingresso.
- Configurazione CORS.
- Limitazione dei dettagli tecnici nelle risposte di errore.

## Gestione della concorrenza

La partecipazione agli eventi utilizza transazioni e locking pessimista mediante JPA, per preservare la consistenza dei dati durante richieste concorrenti.

Durante il collaudo, due runner hanno richiesto contemporaneamente l'iscrizione a un evento con un solo posto disponibile.

Una richiesta è stata accettata con HTTP 201, mentre l'altra è stata rifiutata con HTTP 409. È stato registrato un solo partecipante.

## Compilazione e test

Backend:

```
cd backend
./mvnw clean package
```

Prima della compilazione configurare Java 21 e la variabile RUNMATE_JWT_SECRET come indicato nella sezione di avvio.

Frontend:

```
cd frontend
npm run build
npx ng test --watch=false
```

## Collaudo

Sono state effettuate verifiche relative a:

- Compilazione del backend e del frontend.
- Test automatici dei componenti e dei servizi.
- Autenticazione e autorizzazione.
- Validazione dei dati.
- Gestione delle richieste concorrenti.
- Persistenza dei dati.
- Integrazione tra Angular e Spring Boot.
- Funzionamento delle funzionalità applicative.

## Contesto accademico

Progetto universitario sviluppato per il corso di Piattaforme Software per il Web.

RUNMATE è un prototipo didattico destinato a dimostrare l'applicazione pratica delle tecnologie e delle architetture software studiate durante il corso.