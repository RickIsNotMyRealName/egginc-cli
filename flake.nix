{
  description = "egginc-cli: token-efficient Egg, Inc. protobuf API CLI";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs = { self, nixpkgs, flake-utils }:
    flake-utils.lib.eachDefaultSystem (system:
      let
        pkgs = import nixpkgs { inherit system; };
      in
      {
        packages.default = pkgs.buildNpmPackage {
          pname = "egginc-cli";
          # keep in sync with package.json
          version = "0.2.0";

          src = self;

          # You want a specific Node for reproducibility
          nodejs = pkgs.nodejs_22;

          # IMPORTANT: first build should use fake hash, then replace with real hash from the error output.
          npmDepsHash = "sha256-dXmXTHa/SayWdTy1tht3rK7pOWHqaQg/iJj2Ld7965w=";

          # runs `npm run build`
          npmBuildScript = "build";

          # If you later add native deps, you might need python3/gcc, etc.
          # buildInputs = [ ... ];

          # Ensure the compiled entry has exec bit (handy even if npm bin wrapper exists)
          postBuild = ''
            chmod +x dist/cli.js || true
          '';
        };

        apps.default = flake-utils.lib.mkApp {
          drv = self.packages.${system}.default;
          exePath = "/bin/egginc";
        };

        devShells.default = pkgs.mkShell {
          packages = [
            pkgs.nodejs_22
            pkgs.nodePackages.typescript
          ];
        };

        formatter = pkgs.nixfmt-rfc-style;
      }
    )
    // {
      # Optional: NixOS module for easy install
      nixosModules.default = { config, lib, pkgs, ... }:
        let
          cfg = config.programs.egginc-cli;
        in
        {
          options.programs.egginc-cli.enable =
            lib.mkEnableOption "egginc-cli";

          config = lib.mkIf cfg.enable {
            environment.systemPackages = [
              self.packages.${pkgs.system}.default
            ];
          };
        };
    };
}