<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

# Dev

1. Clonar el proyecto
2. Copiar archivo `.env.template` y renombrar a `.env`
3. Ejecutar el comando

```
npm install
```

4. Levantar imagen de postgres

```
docker compose up -d
```

5. Levantar proyecto

```
npm run start:dev
```

6. Visitar el sitio

```
localhost:3000/graphql
```

7. Ejecutar la mutacion **executeSeed** para llenar informacion en la bd
