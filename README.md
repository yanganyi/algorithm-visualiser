# algorithm visualiser

## want to view the site?
1. fork this repository on github
2. clone your fork to your machine

```bash
git clone https://github.com/<your-username>/algorithm-visualiser.git
cd algorithm-visualiser
```

3. (optional) add the original repo as upstream

```bash
git remote add upstream https://github.com/yanganyi/algorithm-visualiser.git
```

4. install dependencies

```bash
npm install
```

5. start the dev server

```bash
npm run dev
```

6. open the local url shown in terminal (usually `http://localhost:5173`)



<br>

## updating your fork from upstream

```bash
git fetch upstream
git checkout main
git merge upstream/main
git push origin main
```

## requirements

- node.js 18+ (node 20+ recommended)
- npm 9+