# Spotlight

## Description

A music discovery app. (better info soon..)

## Development Setup

### Prerequisites

- [Docker](https://www.docker.com/)

### Getting started

Clone the repo and cd in the root dir

```sh
git clone https://github.com/B-cabrera/spotlight.git
cd spotlight
```

To start the backend, you can either build the image and run it in a container, or use the root level `docker-compose.yaml` to spin up and shutdown the backend (recommended).

**At the time of writing this...**

Running the command below will start up the backend

```zsh
docker-compose up --build -d
```

You can test that the backend is up and running by running the following curl:

```zsh
curl http://localhost:8080/api
```

The backend is running using `tsx --watch`, and is mounting your local project to the file system on the container, so you just have to spin it up once and your following file changes will rerun the server in the container.

_When you are done developing, just simply run the command below to clean up the containers_

```
docker-compose down -v
```

### Tests

When starting up the containers, the unit tests will run automatically. If you would like more info on the test coverage results, open the index.html file in the coverage folder.
