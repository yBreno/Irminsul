# 🌿 IRMINSUL

**Explore Teyvat. Descubra personagens. Conheça suas histórias.**

![Status](https://img.shields.io/badge/Status-V1%20Released-2E8B57)
![.NET](https://img.shields.io/badge/.NET-10-512BD4)
![React](https://img.shields.io/badge/React-19-61DAFB)
![Vite](https://img.shields.io/badge/Vite-8-646CFF)
![SQL Server](https://img.shields.io/badge/SQL%20Server-Database-CC2927)
![Tailwind](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4)

[![Acessar IRMINSUL](https://img.shields.io/badge/IRMINSUL-Acessar%20aplicação-2E8B57?style=for-the-badge)](https://salmon-grass-06ab73e0f.8.azurestaticapps.net/#/personagens)

## 📖 Sobre o projeto

O IRMINSUL é uma aplicação web Full Stack inspirada no universo de Genshin Impact, desenvolvida para centralizar informações sobre seus personagens em uma experiência visual, intuitiva e interativa.

Mais do que um catálogo, o projeto nasceu com o objetivo de aplicar conceitos de arquitetura de software, integração de APIs, persistência de dados, testes automatizados e desenvolvimento de interfaces em uma aplicação completa.

Inicialmente concebido como uma API REST, o IRMINSUL evoluiu para uma plataforma web independente, com frontend próprio, banco de dados relacional e infraestrutura em nuvem.

## ✨ Funcionalidades

- Catálogo inicial com 126 personagens.
- Busca dinâmica por nome.
- Filtros por elemento, região e raridade.
- Ordenação de personagens.
- Visualização em grade e lista.
- Fichas individuais com informações, descrições e lore.
- Interface responsiva.
- Painel administrativo protegido.
- Cadastro, edição e exclusão de personagens.
- Importação de personagens por meio de uma API externa.

## 🛠️ Tecnologias

| Camada | Tecnologias |
|---|---|
| Frontend | React 19, JavaScript, Vite 8 |
| Interface | Tailwind CSS 4, Lucide React |
| Backend | C#, .NET 10, ASP.NET Core |
| Arquitetura | Clean Architecture |
| Persistência | Entity Framework Core, SQL Server |
| Validação | FluentValidation |
| Testes | xUnit, Moq, Node.js Test Runner |
| Documentação | OpenAPI, Scalar |
| Versionamento | Git, GitHub |

## 🏗️ Arquitetura

O IRMINSUL foi desenvolvido com base nos princípios da Clean Architecture, separando responsabilidades e reduzindo o acoplamento entre as diferentes camadas da aplicação.

- **API:** controllers, endpoints, configuração e tratamento global de exceções.
- **Application:** serviços, casos de uso, DTOs, interfaces e validações.
- **Domain:** entidades e regras fundamentais do negócio.
- **Infrastructure:** persistência, repositórios, migrations e integrações externas.
- **Frontend:** interface, componentes e consumo da API REST.
- **Tests:** testes automatizados das funcionalidades.

### Decisões técnicas

A utilização de uma API própria, em vez do consumo direto de serviços externos pelo frontend, permite maior autonomia sobre os dados, consistência das informações, controle das regras de negócio e evolução independente da aplicação.

A persistência em banco de dados relacional reduz a dependência da disponibilidade da API externa durante a navegação pelo catálogo.

## 🔌 API REST

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/characters` | Listar personagens |
| GET | `/characters/{id}` | Consultar personagem |
| POST | `/characters` | Cadastrar personagem |
| PUT | `/characters/{id}` | Atualizar personagem |
| DELETE | `/characters/{id}` | Excluir personagem |
| POST | `/characters/import/{name}` | Importar personagem |

As operações de escrita são protegidas por uma chave administrativa. A consulta ao catálogo permanece pública.

## 🧪 Qualidade de software

O projeto conta com testes automatizados no frontend e no backend, validação de entradas, tratamento centralizado de exceções e mecanismos para preservar a integridade dos dados.

## 🚀 Roadmap

### V1 — Character Archives

- [x] API REST
- [x] Banco de dados relacional
- [x] Integração com API externa
- [x] Testes automatizados
- [x] Catálogo de personagens
- [x] Busca e filtros
- [x] Interface responsiva
- [x] Painel administrativo
- [x] Deploy da aplicação

### V2 — Expansão do universo

- [ ] Talentos
- [ ] Constelações
- [ ] Builds
- [ ] Artefatos
- [ ] Expansão das informações e lore dos personagens

## 👨‍💻 Autor

**Breno Redusino — Full Stack Developer**

- [GitHub](https://github.com/yBreno)
- [LinkedIn](https://www.linkedin.com/in/ybreno/)

## Créditos

Projeto independente desenvolvido para fins educacionais e de portfólio, sem afiliação oficial com a HoYoverse.

Genshin Impact, seus personagens e respectivos materiais pertencem aos seus titulares.

Dados de personagens provenientes do projeto [genshin-db](https://github.com/theBowja/genshin-db).
