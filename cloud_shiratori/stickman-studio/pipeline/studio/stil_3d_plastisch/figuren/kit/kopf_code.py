"""Eddies Kopf als reiner Code (ohne Bilddatei). 480 x 420 Punkte, Ausschnitt x 150..630, y 230..650 im Figurenraum.

kopf("neutral") = mit Augen und Brauen, ohne Mund. kopf("leer") = nur Haut.
Aufbau: Kopfform aus Bezierkurven, Hautverlauf aus gemessenen Farbpunkten, Augen/Brauen als Vektorformen.
Aufruf zum Ansehen:  python kopf_code.py ziel.png
"""
import cairo
import numpy as np

W, H = 480, 420

# Umriss (Bezierkurven, Koordinaten im 800 x 1420 grossen Figurenraum, versetzt um 150/500)
UMRISS = [((188,372),(186,292),(280,246),(380,246)), ((380,246),(486,246),(572,296),(574,372)),
          ((574,372),(582,420),(584,470),(574,500)), ((574,500),(556,548),(524,574),(481,598)),
          ((481,598),(446,622),(410,630),(372,628)), ((372,628),(314,624),(262,586),(232,534)),
          ((232,534),(208,497),(188,448),(188,372))]

# Augen und Brauen: (Farbe RGB, Eckpunkte x,y)
TINTE = [
    ((52, 47, 70), "237.06,183.81 237.06,186.31 237.31,187.31 238.44,188.94 240.44,190.31 243.56,190.44 244.31,190.06 247.56,189.94 249.69,189.44 250.06,189.81 249.94,198.69 250.19,202.56 251.19,206.19 251.94,207.44 252.19,209.31 252.69,209.81 253.31,211.31 255.19,214.31 258.44,217.81 260.69,219.56 263.81,221.06 267.94,221.56 270.44,221.06 271.81,221.06 272.69,220.44 274.56,219.94 276.69,218.69 278.31,217.44 280.94,214.69 283.94,209.44 284.06,208.56 284.81,207.44 285.94,203.44 286.56,198.69 286.56,192.69 285.81,188.56 286.31,187.94 290.19,188.06 293.69,188.94 296.56,188.94 301.94,189.94 308.44,190.19 310.81,187.94 311.31,186.44 311.31,183.56 310.06,181.31 308.44,180.06 306.31,179.94 302.94,179.06 298.94,178.94 297.44,178.31 295.81,178.06 293.56,178.06 289.44,177.44 283.44,177.06 258.31,177.31 257.06,177.81 254.44,178.06 253.56,178.44 252.44,178.19 249.44,179.06 246.94,179.06 244.06,179.81 240.56,180.19 238.06,182.06"),
    ((54, 48, 71), "207.44,180.19 206.31,179.06 204.44,178.06 201.69,177.94 198.19,177.06 194.69,177.06 191.56,176.19 188.31,176.06 185.56,175.44 182.94,175.69 174.69,175.06 162.19,175.31 161.44,175.56 158.69,175.56 157.31,175.94 152.06,176.19 148.81,177.06 144.06,177.19 141.44,177.94 138.69,178.19 137.06,179.19 135.94,180.44 135.19,182.69 135.19,184.56 135.94,186.56 137.81,188.19 139.56,188.94 140.94,188.94 142.94,188.31 145.69,188.06 147.44,187.69 147.94,188.06 147.94,198.94 148.31,201.44 150.06,207.19 152.31,211.31 156.31,215.69 157.56,216.69 159.81,217.81 163.44,218.94 167.81,218.94 172.81,217.06 174.81,215.69 178.69,211.69 180.81,207.94 182.81,202.56 183.56,198.81 183.81,191.44 183.56,188.69 182.81,187.06 182.81,186.69 183.31,186.19 187.31,186.31 190.19,186.94 193.44,187.19 195.06,187.69 199.69,188.06 203.19,188.69 205.69,187.94 207.56,186.44 208.31,184.19 208.44,182.81"),
    ((50, 48, 71), "236.31,136.44 236.31,137.19 236.94,138.81 237.06,140.44 237.69,140.94 245.81,140.94 250.94,141.94 253.56,141.94 258.06,142.81 262.81,143.06 265.56,143.81 269.44,144.06 272.56,144.94 275.69,145.06 278.81,145.81 281.94,145.94 285.44,146.81 288.81,147.06 290.69,147.69 293.81,148.06 296.19,148.81 299.31,149.06 301.06,149.94 301.69,149.94 302.19,149.56 302.31,148.56 304.06,145.44 304.19,144.44 305.19,142.69 304.69,141.94 302.31,140.19 301.69,140.06 299.44,138.31 296.56,136.94 295.56,136.06 236.56,136.19"),
    ((45, 44, 69), "142.81,147.56 143.56,148.69 143.81,149.69 144.69,150.69 144.69,151.31 145.56,153.44 146.19,154.19 146.69,154.31 147.81,153.94 150.06,153.81 153.31,152.94 156.81,152.81 160.69,151.94 164.81,151.69 166.31,151.19 173.06,150.81 175.94,150.06 181.56,149.81 186.31,148.94 191.31,148.81 192.44,148.44 195.81,148.06 209.56,147.81 210.19,147.06 210.69,145.31 210.94,142.44 211.31,141.44 211.06,140.94 210.06,140.19 208.69,139.94 207.56,139.19 206.19,138.94 204.69,138.06 203.19,137.94 201.69,137.06 200.19,136.94 199.06,136.06 164.56,136.19 163.44,137.06 161.81,137.19 160.56,137.94 159.06,138.19 157.94,138.94 156.69,139.06 155.31,139.94 153.81,140.44 153.31,140.94 151.94,141.31 149.69,142.44 143.31,146.31"),
]

# Glanz und feine Schatten: (Farbe 1, Farbe 2, Verlaufsachse, Eckpunkte)
GLANZ = [
    ((243, 245, 252), (220, 218, 230), (412.4, 128.0, 412.4, 206.0), '404.42,128.08 404.08,129.58 406.08,132.42 406.08,135.42 408.25,138.92 406.75,141.08 405.08,141.42 405.08,142.58 406.08,143.42 406.08,147.58 407.08,148.58 407.08,152.58 408.92,153.75 408.92,150.42 407.92,149.42 407.92,146.42 408.92,145.08 407.75,144.42 407.92,143.25 408.75,142.92 409.25,144.92 410.25,145.58 410.08,149.58 411.08,150.42 411.08,154.58 413.08,157.42 413.08,161.75 414.25,162.58 414.25,165.42 413.25,166.08 412.75,162.08 407.08,162.25 409.08,164.42 409.08,174.58 410.08,175.42 410.08,196.42 413.92,199.25 414.08,203.58 415.08,204.42 414.08,205.75 415.08,206.08 415.92,205.58 415.92,202.42 416.92,201.58 416.92,192.58 417.92,191.58 417.92,172.42 416.92,171.58 416.92,165.42 417.92,164.25 415.92,161.58 415.92,157.42 417.58,156.92 418.42,157.92 419.92,157.58 419.92,152.42 414.92,151.58 414.92,150.42 413.92,149.58 413.92,146.42 412.92,145.58 412.92,143.42 411.92,142.58 411.92,138.42 410.92,137.58 409.92,132.42 408.58,131.08 407.42,131.08 405.58,128.08'),
    ((188, 193, 236), (194, 196, 239), (52.7, 140.0, 52.7, 151.0), '53.75,139.08 52.92,139.58 53.08,142.58 52.08,143.42 52.08,146.58 51.08,147.42 51.08,150.42 50.08,151.92 52.92,149.58 52.92,147.42 53.92,146.58 53.92,143.42 55.92,141.58 54.08,140.75'),
    ((197, 195, 241), (196, 198, 239), (49.1, 156.0, 49.1, 208.0), '50.25,155.08 50.08,160.58 48.08,162.42 48.08,164.58 47.08,165.42 47.08,166.58 48.08,167.42 48.08,171.58 47.08,172.42 47.08,174.58 46.08,175.42 46.08,180.58 47.08,181.42 47.08,188.58 48.08,189.42 48.08,191.58 50.08,194.42 49.92,197.42 51.08,198.42 51.08,200.58 53.08,204.58 52.92,208.42 53.75,208.92 53.92,203.42 52.92,202.42 51.92,198.25 50.92,197.58 51.92,195.58 50.92,193.42 51.92,192.25 49.92,189.58 49.92,183.42 47.92,180.58 47.92,175.42 50.92,171.58 50.92,168.42 49.92,167.58 49.92,163.42 51.92,160.58 51.92,157.42'),
    ((244, 248, 252), (239, 242, 255), (403.7, 161.0, 403.7, 209.0), '397.42,161.08 397.08,164.42 398.08,165.42 398.08,167.58 399.08,168.42 399.08,170.58 400.08,171.42 400.08,173.58 401.08,174.42 401.08,177.58 403.08,179.42 403.08,182.92 402.08,183.42 402.08,185.42 401.08,186.92 402.92,185.58 402.92,183.08 403.58,182.92 404.25,183.58 404.08,186.58 405.08,187.42 405.25,193.42 404.75,194.08 403.92,193.58 403.92,190.42 403.08,190.25 403.08,196.58 404.58,196.92 405.75,195.92 407.08,197.42 406.92,209.42 407.75,209.92 407.92,207.58 408.92,206.58 408.92,185.58 406.92,184.58 406.92,181.42 404.92,180.58 404.92,173.42 403.92,172.58 403.92,169.42 402.92,168.58 402.92,166.42 400.92,165.58 400.92,164.42 402.42,162.92 403.58,162.92 403.92,161.42'),
    ((210, 217, 236), (210, 217, 237), (393.7, 163.0, 393.7, 166.0), '392.42,163.08 392.08,165.58 393.42,166.92 395.58,166.92 395.75,163.25'),
    ((215, 215, 236), (214, 217, 232), (399.8, 176.0, 399.8, 183.0), '399.25,175.08 398.92,177.42 400.08,178.42 399.92,183.42 400.58,183.92 400.92,178.25 399.92,177.75 399.92,175.42'),
    ((253, 248, 243), (253, 248, 243), (193.0, 233.2, 202.0, 233.2), '192.08,233.25 192.58,234.08 202.92,233.75 202.42,232.92'),
    ((251, 246, 244), (251, 246, 244), (425.9, 234.0, 425.9, 237.0), '425.42,234.08 424.08,235.42 424.08,236.58 425.42,237.92 426.58,237.92 427.92,236.58 427.92,234.42'),
    ((239, 226, 241), (240, 227, 242), (64.2, 236.0, 64.2, 241.0), '63.25,235.08 63.08,237.58 65.75,241.92 66.08,240.58 64.92,239.58 64.92,237.42'),
    ((250, 245, 243), (250, 245, 243), (424.9, 242.0, 424.9, 253.0), '426.58,242.08 425.42,242.08 424.08,243.42 424.08,246.58 425.08,247.58 424.08,249.42 424.25,253.92 425.92,251.58 425.92,246.42 426.92,245.58'),
    ((251, 246, 243), (242, 240, 243), (421.9, 259.0, 421.9, 270.0), '423.75,258.08 422.92,258.58 423.08,260.42 421.08,264.42 421.08,268.58 419.92,269.58 420.25,270.92 422.08,268.42 421.92,265.58 423.92,261.58'),
    ((252, 247, 243), (252, 247, 243), (413.8, 273.0, 413.8, 289.0), '418.58,273.08 416.42,273.08 415.58,274.08 414.42,274.08 411.08,278.42 411.25,289.92 411.92,289.75 412.92,286.42 418.92,275.58'),
    ((238, 229, 240), (231, 227, 240), (208.0, 389.5, 310.0, 389.5), '310.92,376.25 304.42,377.08 299.58,380.08 296.42,380.08 289.58,384.08 286.42,384.08 285.58,385.08 281.42,385.08 279.08,386.42 278.58,388.08 272.42,388.08 271.58,389.08 257.42,389.08 256.58,390.08 253.42,390.08 251.58,392.08 242.42,392.08 241.58,393.08 230.42,393.08 229.58,394.08 225.42,394.08 224.58,393.08 207.58,392.92 207.08,393.75 211.42,393.92 212.42,394.92 220.58,394.92 221.42,395.92 237.58,395.92 238.42,394.92 241.58,394.92 242.42,395.92 244.58,395.92 245.42,394.92 249.58,394.92 250.42,393.92 259.58,393.92 260.42,392.92 266.58,392.92 267.42,391.92 270.58,391.92 271.42,390.92 275.58,390.92 276.42,389.92 278.58,389.92 279.42,388.92 281.58,388.92 282.42,387.92 285.58,387.92 288.42,385.92 293.58,384.92 294.42,383.92 295.58,383.92 298.42,381.92 300.58,381.92 305.42,378.92 310.75,376.92'),
]

RAND_BREITE, RAND_FARBE = 0, (240, 236, 250)


# Hautverlauf: 106 Zeilen mit je 41 Farbpunkten (RRGGBB)
HAUT = [
    "aebad2b1bcd5b3bfd7b6c1d9b9c3dbbbc5debec7e0c0c9e2c3cbe4c5cde6c7cfe8c8d1eacad2ecccd3eecdd5f0cfd6f1d0d7f3d1d8f4d2d9f5d3daf5d3daf5d3dbf5d3dbf4d2daf3d1d9f2cfd8f0cdd6eecbd4ebc8d2e8c5cfe5c3cce2c0c9debdc5dbbac2d7b6bed3b3bbceb0b7caadb3c6a9b0c1a6acbda3a8b9",
    "b0bcd5b3bed7b6c1d9b8c3dbbbc5debec8e0c0cae2c3cce4c5cee6c7d0e8c9d1eacbd3eccdd4edced6efcfd7f1d1d8f2d2d9f3d2daf4d3dbf5d4dbf5d4dbf5d4dcf5d4dbf5d3dbf4d2daf3d0d9f1ced8efccd6edcad3eac7d1e7c5cee4c2cbe1bfc7ddbcc4d9b9c0d5b6bdd1b2b9cdafb6c9acb2c5a8afc0a5abbc",
    "b2bed7b5c0d9b8c3dbbbc5debdc8e0c0cae2c3cce4c5cee6c8d0e8cad2eaccd4ecced5edcfd7efd0d8f0d1d9f2d2daf3d3dbf4d4dbf5d5dcf5d5dcf5d5dcf5d5dcf5d5dcf5d4dcf4d3dbf3d2daf2d0d9f0ced7eeccd5ecc9d2e9c7d0e6c4cce3c1c9dfbec6dbbbc3d8b8bfd4b5bcd0b1b8ccaeb5c8abb1c4a7aec0",
    "b5c0d9b8c3dbbac5debdc7e0c0cae2c2cce4c5cee7c8d1e9cad3ebccd4ecced6eed0d8efd2d9f0d3daf1d4dbf2d4dbf4d5dcf4d6ddf5d6ddf5d6def5d6ddf5d6ddf5d6ddf5d6ddf5d4ddf4d3dcf3d1daf2cfd9f0cdd6eecbd4ebc9d1e8c6cee5c4cbe1c1c8debec5dabac2d6b7bed3b4bbcfb1b7cbadb4c7aab0c4",
    "b7c2dbbac5debdc7e0bfcae2c2cce5c5cee7c7d1e9cad3ebccd5edcfd7efd1d8f0d3daf1d4dbf2d5dcf2d6ddf3d6ddf4d7def5d7def5d8dff5d7dff5d7def5d6def5d7ddf5d7def5d5def5d4ddf4d2dcf3d1daf1cfd8efcdd5edcbd3eac9d0e7c6cde3c3cae0c0c7ddbdc4d9bac1d6b6bdd2b3bacfb0b6cbacb3c7",
    "bac4debcc7e0bfc9e2c2cce4c4cee7c7d0e9cad3ebccd5edcfd7efd1d9f1d3dbf2d5dcf3d6ddf4d7def4d8dff4d9e0f5d9e0f5d9e0f5d9e0f5d8dff5d8dff5d8dff5d7dff5d7def5d6def5d4def5d3ddf4d2dbf3d1d9f1cfd7eecdd4eccbd2e9c8cfe6c5cce2c2c9dfbfc6dcbcc3d9b9c0d5b5bcd2b2b9ceafb6cb",
    "bcc6e0bfc9e2c1cbe4c4cee7c7d0e9c9d2ebccd5edced7efd1d9f1d3dbf2d5ddf4d7def5d8dff6d9e0f6d9e0f6dae1f6dae1f6dae1f6dae1f6dae0f6d9e0f5d9e0f5d8dff5d7dff5d7def5d6def5d5def5d4dcf4d3daf2d1d8f0d0d6edcdd4eacad1e8c8cee5c4cce2c1c9dfbec5dbbbc2d8b8bfd5b4bcd2b1b8cf",
    "bec9e2c1cbe4c3cde6c6d0e9c9d2ebcbd4edced7efd0d9f1d3dbf2d5ddf4d7dff5d9e0f6dae1f6dae1f6dbe1f6dbe2f6dbe2f6dbe2f6dbe2f6dbe2f6dae1f6dae1f6d9e0f5d8dff5d8dff5d7def5d6def5d5dcf5d5dbf3d3d9f1d1d7eecfd5ecccd3eac9d1e7c6cee4c3cbe1c0c8debdc4dbbac1d8b7bed5b3bbd2",
    "c1cbe4c3cde6c6cfe8c8d2eacbd4edcdd6efd0d8f1d2dbf2d4ddf4d7dff5d8e0f6dae1f6dbe1f6dbe2f6dce2f6dde3f6dde3f7dde3f7dde3f7dce3f6dce2f6dbe2f6dae1f6d9e0f6d9e0f5d8dff5d7def5d6def5d6dcf4d5daf2d3d9f0d1d7eeced5eccbd3e9c8d0e7c5cde4c2cae1bfc7debcc4dbb9c0d8b6bdd5",
    "c3cde6c5cfe8c8d1eacad3eccdd6eecfd8f0d2daf2d4dcf4d6def5d8dff6dae1f6dbe2f6dce2f6dde3f7dde4f7dee4f7dee4f7dee4f7dee4f7dee4f7dde3f7dce3f6dbe2f6dae1f6d9e0f6d8dff5d7dff5d7def5d6ddf5d6dcf2d4dbf1d2d9efcfd7edcdd5ebcad2e9c7cfe7c4cce4c1c9e1bec6debbc3dcb8c0d9",
    "c5cee7c8d1eacad3ecccd5eecfd7f0d1d9f2d3dbf3d5ddf5d8dff6dae0f6dbe2f6dce3f6dde3f7dee4f7dfe5f7dfe5f7e0e6f7e0e6f7e0e5f7dfe5f7dee4f7dee4f7dde3f6dbe2f6dae1f6d9e0f5d8dff5d7def5d6def5d6ddf4d4dcf2d2dbf1d0d9efced6eeccd4ebc9d1e9c6cee7c4cbe4c1c8e1bec5dfbac2dc",
    "c7d0e9cad2ebccd5edced7efd0d9f1d3dbf3d5ddf4d7def5d9e0f6dbe1f6dce2f6dde3f7dee4f7dfe5f7e0e6f8e1e7f8e1e7f8e1e7f8e1e7f8e1e6f8e0e6f7dfe5f7dee4f7dce3f6dbe2f6dae1f6d9e0f5d8dff5d7def5d6ddf4d5ddf3d3dcf3d2daf1d0d8f0cdd5eecbd2ebc8cfe9c5cde6c3cae4c0c7e1bdc5df",
    "c9d2eaccd4ecced6eed0d8f0d2daf2d4dcf4d6def5d8dff6dae1f6dbe2f6dde3f7dee4f7dfe5f7e1e6f8e2e7f8e2e8f8e3e8f8e3e8f8e2e8f8e2e7f8e1e7f8e0e6f7dfe5f7dde4f7dce2f6dbe1f6d9e0f6d8dff5d7def5d6def5d5ddf4d4ddf4d3dbf3d1d9f1cfd6efcdd4edcad1ebc7cfe9c4cce6c2c9e4bfc7e2",
    "cbd3eccdd5eecfd7efd2d9f1d4dbf3d6ddf4d7dff5d9e0f6dbe1f6dce3f6dee4f7dfe5f7e1e6f8e2e7f8e3e8f8e3e9f9e4e9f9e4e9f9e4e9f9e3e8f8e2e8f8e1e7f8e0e6f7dee4f7dde3f7dbe2f6dae1f6d9e0f5d7dff5d6def5d6ddf4d4ddf4d4dbf4d2d9f3d0d7f1ced5efcbd3edc9d0ebc6cee9c4cbe7c1c9e4",
    "cdd5edcfd7efd1d9f0d3dbf2d5dcf3d7def5d9e0f6dae1f6dbe2f6dde3f7dee4f7e0e6f7e1e7f8e3e8f8e4e9f9e5eaf9e5eaf9e5eaf9e5eaf9e4e9f9e3e8f8e2e7f8e1e6f8dfe5f7dde4f7dce2f6dae1f6d9e0f5d8dff5d7def5d6ddf4d5ddf4d5daf4d3d9f3d1d8f2cfd6f0cdd4efcad2edc8d0ebc6cde9c3cbe7",
    "ced6eed0d8efd2daf1d4dbf2d6ddf4d8dff5dae0f6dae1f6dce2f6dde4f7dfe5f7e1e6f8e2e8f8e3e9f9e5eaf9e5eaf9e6ebf9e6ebf9e6eaf9e5eaf9e4e9f9e3e8f8e1e7f8e0e5f7dee4f7dce3f6dbe1f6d9e0f6d8dff5d7def5d6ddf4d5ddf4d5dbf4d4daf4d2d9f3d0d7f1ced6f0ccd4eecad1edc8cfebc5cde9",
    "cfd7efd1d8f0d3daf1d5dcf2d7def3d8dff5d9e0f6dae1f6dce2f6dee4f7dfe5f7e1e7f8e3e8f8e4e9f9e5eaf9e6ebf9e6ebf9e6ebf9e6ebf9e6eaf9e4eaf9e3e8f8e2e7f8e0e6f7dee4f7dde3f6dbe2f6d9e0f6d8dff5d7def5d6ddf5d5ddf4d5dcf4d3dbf4d2daf3d0d9f2cfd7f1cdd5f0cbd3eec9d1edc8ceeb",
    "d0d7f0d2d9f1d4dbf2d5dcf3d7def3d8dff4d9e0f5dae1f6dce3f6dee4f7e0e5f7e1e7f8e3e8f8e4e9f9e6eaf9e6ebf9e7ebfae7ecfae6ebf9e6ebf9e5eaf9e3e9f9e2e7f8e0e6f8dee5f7dde3f7dbe2f6dae0f6d8dff5d7def5d6ddf5d5ddf4d5dcf4d3dcf4d2dbf3d1daf3d0d8f2ced6f1cdd4f0cbd2efcad0ed",
    "d1d8f1d3d9f2d4dbf2d5dcf3d7def3d8dff4d9e0f5dae1f6dce3f6dee4f7e0e5f7e1e7f8e3e8f8e4e9f9e6eaf9e6ebf9e7ebfae7ecfae6ebf9e6ebf9e5eaf9e3e9f9e2e7f8e0e6f8dee5f7dde3f7dbe2f6dae0f6d8dff5d7def5d6ddf5d5ddf4d5dcf4d4dcf4d3dcf4d2daf3d1d9f3d0d7f2ced5f1cdd3f0cbd2ef",
    "d2d8f1d3daf2d4dbf3d5dcf3d6ddf4d7def5d9e0f5dae1f6dce2f6dee4f7dfe5f7e1e7f8e3e8f8e4e9f9e5eaf9e6ebf9e6ebf9e7ebf9e6ebf9e6eaf9e4eaf9e3e8f8e2e7f8e0e6f8dee4f7dde3f7dbe2f6d9e0f6d8dff5d7def5d6ddf5d5ddf4d4dcf4d4dcf4d4dcf4d3dbf4d2d9f3d1d8f3d0d6f2ced5f1cdd3f1",
    "d3d9f2d4daf3d4dbf3d5dcf4d6ddf5d8dff5d9e0f5dae1f6dce2f6dde4f7dfe5f7e1e6f8e2e8f8e4e9f9e5eaf9e5eaf9e6ebf9e6ebf9e6ebf9e5eaf9e4e9f9e3e8f8e1e7f8e0e6f7dee4f7dce3f6dbe1f6d9e0f6d8dff5d7def5d6ddf4d5ddf4d4dcf4d4dcf4d4dbf4d4daf4d3d9f4d2d8f3d1d7f3d0d6f2cfd5f2",
    "d3d9f2d4daf3d5dbf4d6dcf4d7ddf5d7dff5d8dff5dae1f6dbe2f6dde3f7dee4f7e0e6f8e1e7f8e3e8f8e4e9f9e5eaf9e5eaf9e5eaf9e5eaf9e4e9f9e3e9f8e2e7f8e1e6f8dfe5f7dde4f7dce2f6dae1f6d9e0f5d8dff5d7def5d6ddf4d5ddf4d4dcf4d4dcf4d4daf4d4daf4d3d9f4d3d9f4d2d8f4d2d7f3d1d7f3",
    "d3d9f3d4daf3d5dbf4d5ddf4d6def5d7def5d8dff5d9e0f6dbe1f6dce3f6dee4f7dfe5f7e1e6f8e2e7f8e3e8f8e4e9f9e4e9f9e4e9f9e4e9f9e3e8f8e2e8f8e1e7f8e0e6f7dee4f7dde3f7dbe2f6dae1f6d9e0f5d7dff5d6def5d5ddf4d5dcf4d4dcf4d4dcf4d3daf4d3daf4d4daf4d4d9f4d3d9f4d3d9f4d3d9f4",
    "d4d9f3d4daf4d5dbf4d5dcf4d5def5d7def5d8dff5d9e0f5dae1f6dce2f6dde3f7dee4f7e0e5f7e1e6f8e2e7f8e2e8f8e3e8f8e3e8f8e3e8f8e2e7f8e1e7f8e0e6f8dfe5f7dde4f7dce3f6dbe1f6d9e0f6d8dff5d7def5d6ddf5d5ddf4d5dcf4d4dcf4d4dbf4d3dbf4d3dbf4d4daf4d4daf4d5daf4d5daf5d5daf5",
    "d4d9f3d4daf4d5dbf4d5dcf4d6ddf4d6def5d7def5d8dff5d9e0f6dbe1f6dce2f6dde4f7dee5f7e0e5f7e0e6f8e1e7f8e1e7f8e1e7f8e1e7f8e1e6f8e0e6f7dfe5f7dee4f7dde3f6dbe2f6dae1f6d9e0f5d8dff5d7def5d6ddf4d5ddf4d4dcf4d4dcf4d4dbf4d3dbf4d4dbf4d4dbf4d5dbf4d6dbf5d7dcf5d8ddf6",
    "d3d9f4d4daf4d5dbf4d5dcf4d5ddf4d6ddf5d7def5d8dff5d9e0f5dae1f6dbe2f6dce3f6dde3f7dee4f7dfe5f7e0e5f7e0e6f7e0e6f7e0e6f7dfe5f7dfe5f7dee4f7dde3f7dce2f6dae1f6d9e0f6d8dff5d7def5d6def5d5ddf4d5dcf4d4dcf4d4dcf4d3dbf4d3dbf4d3dbf4d4dbf4d5dcf5d7ddf5d8def5dadff6",
    "d3d9f3d3daf4d4dbf4d5dbf4d5ddf4d6ddf4d6def5d7def5d8dff5d9e0f5dae1f6dbe2f6dce3f6dde3f7dee4f7dee4f7dee4f7dee4f7dee4f7dee4f7dde3f7dce3f6dbe2f6dae1f6d9e0f6d8dff5d8dff5d7def5d6ddf4d5ddf4d5dcf4d4dcf4d4dbf4d3dbf4d3dbf4d3dbf4d4dcf4d6ddf4d8def5dae0f6dde2f6",
    "d2d8f3d3daf4d3dbf4d3dcf4d5dcf4d5ddf4d6ddf4d6def5d7dff5d8dff5d9e0f5dae1f6dbe1f6dce2f6dce3f6dde3f6dde3f7dde3f7dde3f7dce3f6dce2f6dbe2f6dae1f6d9e0f6d9e0f5d8dff5d7def5d6def5d5ddf4d5dcf4d4dcf4d4dcf4d4dbf4d3dbf4d3dbf4d3dbf4d4dcf4d6ddf4d9dff5dce2f5e0e4f6",
    "d1d7f3d2d9f3d3dbf4d4dcf4d4dcf4d5dcf4d5ddf4d6ddf5d7def5d7dff5d8dff5d9e0f5dae0f6dae1f6dbe1f6dbe2f6dbe2f6dbe2f6dbe2f6dbe2f6dae1f6dae1f6d9e0f6d9e0f5d8dff5d7def5d6def5d6ddf4d5ddf4d5dcf4d4dcf4d4dbf4d3dbf4d3dbf4d3dbf4d3dbf4d4dcf4d6def4dae0f5dee4f5e3e7f5",
    "cfd5f2d1d8f3d3daf4d4dcf4d4dcf4d4dcf4d5ddf4d5ddf4d6ddf5d7def5d7dff5d8dff5d9e0f5d9e0f5dae0f6dae1f6dae1f6dae1f6dae1f6dae1f6d9e0f6d9e0f5d8dff5d8dff5d7def5d6def5d6ddf4d5ddf4d5dcf4d4dcf4d4dcf4d3dbf4d3dbf4d3dbf4d3dbf4d3dbf4d4dcf4d7def4dbe1f4e0e5f4e6e9f4",
    "ced3f2d0d6f3d2d9f4d4daf4d4dcf4d4dcf4d4dcf4d5ddf4d5ddf4d6ddf5d6def5d7def5d8dff5d8dff5d8dff5d9e0f5d9e0f5d9e0f5d9e0f5d8e0f5d8dff5d8dff5d7def5d7def5d6def5d6ddf4d5ddf4d5dcf4d4dcf4d4dcf4d4dbf4d3dbf4d3dbf4d3dbf4d3dbf4d3dbf4d4dcf4d7dff4dde3f4e2e7f3e7eaf2",
    "cdd2f2cfd5f2d1d8f3d2dbf4d4dbf4d4dcf4d4ddf5d5dcf4d5ddf4d5ddf4d6ddf4d6def5d7def5d7def5d7dff5d8dff5d8dff5d8dff5d8dff5d7dff5d7def5d7def5d6def5d6ddf5d6ddf4d5ddf4d5dcf4d4dcf4d4dcf4d4dbf4d3dbf4d3dbf4d3dbf4d3dbf4d2dbf4d3dbf4d4ddf4d9e1f4dfe5f3e3e7f1e6e9ef",
    "cdd2f2ced4f2d0d6f2d2d9f3d4ddf5d0d4f0cfd5f0d5dbf5d5dbf4d5ddf4d4ddf4d5ddf4d6ddf5d6def5d6def5d7def5d7def5d7def5d7def5d7def5d7def5d6ddf5d6ddf4d5ddf4d5ddf4d5dcf4d4dcf4d4dcf4d4dbf4d3dbf4d3dbf4d2dbf4d2dbf4d4dbf4d5ddf5d2daf4d8e0f5dfe5f4e1e6f1e1e6eee0e5ea",
    "ced4f2cfd4f2cfd6f2d1d8f3d5dff5c7c8eec9ccedd4dbf6d6dcf4d8daf2d8ddf5d7ddf4d5ddf4d5ddf4d6ddf4d6ddf5d6ddf5d5ddf4d6def5d5ddf4d4dcf4d5ddf4d5ddf4d5dcf4d5dcf4d3dcf4d4ddf4d4dbf4d3dbf4d3dbf4d4dbf4d6daf3d9dbf5d2d9f2e1e5f7ced8f3e0e5f6e3e8f3e1e6efdce2ead7dee5",
    "d1d8f3d1d7f3d1d7f3d2d9f4d5def4bec2eec7cef3d2d9f2d4dcf3d4dcf3d4dcf3d5dbf3d6dcf3dedbf0d4ddf2d6ddf3d7ddf3d8ddf4d3daf1d8ddf4dfe2f6d5ddf4d5dbf4d5dbf4d3dcf4d7dcf3d6daf2d2dbf4d0dbf4d3d8f0d2d8f1d0d9f0d0dbf2cdd5efe3e9f5ced7f4e0e6f4e1e5f0dbe0ebd3dae5cbd4e0",
    "d6def5d4ddf5d3dbf5d3dbf4d3dcf4bcc0efc6cdf3d0d9f2d4dbf3d4dbf3d4dcf3d4dcf3d4dcf3d8dbf1d6dbf1d8dbf1dddbf3e1ddf5d4dbf2d5d9f0e2daefd9dbf3d7dbf5d7daf3d7d8f1dad5efd3dbf4d3dbf3d3dbf3d0d9f1d0daf1cfdaf1d0dbf1cbd6f0e5e8f4d1daf5d7def0d5dbebced6e6c5d0e0bdcadb",
    "dce8f6d9e4f6d7e0f6d5ddf5d1d8f2bcc0efc7cef3d1d9f2d3dcf3d3dbf3d3dbf3d3dbf3d3dbf3d4daf0d6d8efdad8f0ddd8f2dad8f2d1d9f0d1d9f2dbdaf0d3d8f4d9dbf5d8d8f1d8d9f2d5daf5d3dbf6d2dbf4d2dcf3d1d9f1d1d9f1d0d9f1d0dbf1cbd7f1e2e4f1d5def7ccd4ecc4cee6bdc9e1b5c4dcadbfd7",
    "e3f3f8dfecf7dae5f6d5def5d0d7f3bdc1f0c7cef3d1d9f3d4dbf3d3dbf3d3dbf3d3dbf3d4dcf3d1d6ecd4d6ebd9d8f0dbd7f2d9d8f3d3d9f1d2d9f1d8d9f2d6daf6d6d9f2d6d9f2d8dbf4d9dffbd3dbf6d3dbf3d3dbf3d1d9f1d1d9f1d0d9f1cfdbf1ccd7f1dee2f1d9e0f8c3ceebb5c4e3adbedda6b9d99fb5d5",
    "ecfffae5f6f8deebf6d6e0f5ced4f3bdc1f2c7cef3d2daf4d3dbf3d3dbf3d3dbf3d4dcf4d3dbf3d0d3e8d3d4e9d7dbf3d5dcf4d5dbf3d3dbf3d3dbf4d3dbf3d3dbf3d3dbf3d3dbf3d3dbf3d4dcf4d3dbf3d3dbf3d3dbf3d3dbf3d3dbf3d1dbf2cfdaf1cdd8f1dde2f1dee3f9bccaebabbde2a1b6dd9ab1d992add5",
    "f5fffcebfff9e1f0f7d8e2f5ced3f3bdc1f2c7cef3d2daf4d3dbf3d3dbf3d3dbf3d4dbf3d3dbf3d9def6dadbf3d6dcf4d3dcf4d6dcf4d3dbf3d3dbf3d3dbf3d3dbf3d3dbf3d3dbf3d3dbf3d3dbf3d3dbf3d3dbf3d3dbf3d3dbf3d3dbf3d2dbf3d0dbf1cfd6f1dadfeee0e4f9bdcbecaabee49db5df92aedb88a7d7",
    "fefffef1fffae5f5f7d8e2f4cdd3f2bdc1f2c7cef3d2daf4d3dbf3d3dbf3d4dcf4d3dbf3d3dcf4d7ddf6d9dcf5d6dcf5d4dcf4d4dcf4d4dcf4d4dcf4d4dcf4d4dcf4d4dcf4d3dcf4d2dbf3d3dbf3d3dbf3d3dbf3d3dbf3d3dbf3d3dbf3d4dbf4cfd9f1d5ddefdae1eadae0f5c6d2efb1c4e9a0b8e490aee082a5db",
    "fffffff7fffce8fbf8dae6f5cccff2bdc1f2c7cef3d2daf4d4dcf3d3dbf3d4dcf4d5dbf3d6dcf4d6ddf5d9dcf5d6dcf4d4dcf4d5dcf4d4dcf4d4dcf4d4dcf4d6dbf4d6dcf4d5dbf4d5daf3d4dbf3d3dbf3d3dbf3d3dbf3d3dbf3d3dbf3d5dcf4ccd5efe5ecf7f1f6f9dadff3cbd6f3b8caefa5beea92b2e680a6e1",
    "fffffffdfffeecfffadbe7f6ccd0f2bdc2f3c9d0f5d2daf3d5ddf4d4dcf4d4dcf4d5daf3d8dcf5d7ddf5d8dcf5d9dcf5d6dcf5d4dcf4d4dcf4d4dcf4d4dcf4dadbf4d8daf3d7daf3d8daf3d4dbf3d3dbf3d3dbf3d3dbf3d3dbf3d3dbf3d4dbf3d1daf3dde1f0f4f5efd7ddf4cfdbf5bed0f3aac3f096b7ec82aae8",
    "ffffffffffffeffffbdce8f6ccd0f2bdc2f3c8cff4d2daf3d4dcf4d4dcf4d4dcf4d5dbf3d8dcf5d6dcf5dadcf5dedbf5dbdbf5d7dcf5d4dcf4d4dcf4d4dcf4dadbf4dbddf6d8d9f2d9daf3d6daf3d3dbf3d3dbf3d3dbf3d3dbf3d3dbf3d3dbf3d1daf3dbdff2f2f4eed9def3ced9f5bfd1f6aec7f49bbcf288b0f0",
    "fffffffffffff3fffce0f0f7c9cbf1bec3f3c8cff5d2daf4d4dcf4d4dcf4d4dcf4d5dbf4d9dbf5dcdbf5e1daf5e0d9f4dcd7f2dcdbf4d4dcf4d4dcf4d4dcf4dadbf4d9dbf4dadcf6dadbf4d8daf3d3dbf3d3dbf3d3dbf3d3dbf3d3dbf3d3dbf3d2dbf3d7dcf4f7f5f6dbdff2cdd9f6bfd2f7b0caf8a0c1f78fb8f7",
    "fffffffffffff4fffde0eef7c9cbf1bec3f3c8cff4d1d9f3d5ddf4d4dcf4d4dcf4d5dcf4dadaf4dddaf4e1daf4e1d9f4e0d8f4dbdaf4d4dcf4d5dcf4d5dcf4d9dbf4dbdcf4dcddf6dbddf6d9ddf6d5ddf5d3dbf3d3dbf3d3dbf3d3dbf3d3dbf3d3dcf3d3d9f2f4f3f4dadff3ced9f5c1d3f8b3cdfaa5c6fc97bffd",
    "fffffffffffff4fffde0eef8cccff1bdc2f0c8cef6d0d8f2d6def5d4dcf4d4dcf4d4dcf4d6d9f2dbd9f1dedaf2e1dbf5e1dbf6dfdaf5d5dcf4d5dcf4d5dcf4d9dcf4deddf4dfddf5dddef7dadef7d7def6d3dcf4d4dcf4d4dcf4d3dbf3d3dbf3d4dcf3d0d9f2f0eff4dadef3cedaf5c2d4f8b7d0fcabcbffa0c6ff",
    "fffffffffffff2fffde0eff8cbcef1bec2f0c8cef5d0d8f2d5ddf5d4dcf4d4dcf4d4dcf4d5daf2d5d6eddad8eee0ddf3e0def7e0ddf7d5dcf5d5dcf4d4dbf3dedef4e3def4e2ddf4deddf6dadef7d8dff7d3dbf3d4dcf4d4dcf4d3dbf3d3dbf3d4dcf3cfd8f3ecedf3dbdff2cdd9f5c4d6fabbd3feb2d0ffa9cdff",
    "fffffffdffffeffffce0edf8cdd2f2bdc2f0c6ccf3d0d8f2d5ddf5d4dcf4d4dcf4d4dcf4d5dcf4cdd1e8d6d5e9dedcecdddbf2dddbf6d6ddf5d5dcf5d6ddf5e7e0f4e7ddf2e3dbf2dedaf2daddf7d8dcf5d4dcf3d4dcf4d4dcf4d3dbf3d3dbf3d4dcf3cfd8f3ececf1d8def1d0daf6c8d8fbc0d7ffb9d5ffb3d4ff",
    "fffffff5fffeeafdfbdeeaf7cfd4f3bfc1f0c7ccf3cfd8f2d6def5d4dcf4d4dcf4d4dcf4d6ddf5ccd1e8d5d5ebe0dbf3dddbf5dcdbf5d6ddf5d6ddf5d4dcf4e3d9efe6daf1e3daf3dedaf5d9dcf5d7daf4d4dcf4d4dcf4d4dcf4d3dbf3d3dbf3d4dcf3cfd8f3ebeaf3d7dcf0d2dcf7cbdbfcc6dbffc1dbffbcdaff",
    "f3fffbebfefae4f3f9dde8f8d2d8f4c0c1edc8ccf4cdd5f2d6def5d5ddf5d6ddf5d6ddf5d5dcf4d3d6eed8d7f0dddbf5d8dcf5d6ddf5d6ddf5d6ddf5d6ddf5dfdbf2e2daf2e0daf5dbdcf7d5dcf4d5ddf5d4dcf4d4dcf4d4dcf4d4dcf4d4dcf4d5ddf4d0dbf5e5e3f1dadef1d1dcf8ceddfdccdeffc9dfffc7e0ff",
    "e6f4f5e1edf6dce7f6d8e1f6d4dcf5c0c2eec8ccf4ccd5f1d5ddf5d5ddf5d6ddf5d5ddf5d6ddf5dddcf5dedaf4dbdbf4d8dcf5d6ddf5d6ddf5d6ddf5d6ddf5dbdaf3dfdcf6dfdcf7dbdcf7d5ddf5d5ddf5d5ddf5d4dcf4d4dcf4d4dcf4d4dcf4d5dcf4d1daf4e2e2f3d4daf1d5def7d3e0fcd1e1ffd1e3ffd0e5ff",
    "dce3efd8dff0d5dbf2d3dbf4d6def6bfc2eec7caf3ccd4f1d5ddf4d5ddf5d6ddf5d5ddf5d6ddf5e5dcf6e3dcf6dcdcf5d8dcf5d6ddf5d6ddf5d6ddf5d5ddf5dce1fadedff9dfdef9dadcf7d4dcf4d4dcf5d4dcf4d4dcf4d4dcf4d4dcf4d4dcf4d5dcf4d2dbf4dde0f6d4dbf3d5def7d6e1fbd6e3ffd7e6ffd9e9ff",
    "d6d8ead2d4ecd0d2eed0d4f1d8e0f6c4c4eec6caf3ced3f1d5ddf4d6ddf5d6ddf5d6ddf5d6ddf5e3daf5e5ddf9dfe0f9d8dcf5d6ddf5d6ddf5d6ddf5d6ddf5d8dff7dedff7e0def8dbdcf7d5ddf5d5ddf5d5ddf5d4dcf4d4dcf4d4dcf4d4dcf4d4dcf4d3dcf4dadaf3d5dcf4d6ddf5d7e0f8d9e3fcdde7ffe0ebff",
    "d4d2e7d1d0e9cfceebd0d2eed9e2f8c9c5e5c6caf3ced1f1d5dcf3d6ddf6d5ddf4d6ddf5d6ddf5d6dcf5e6dcfadcdcf4d5ddf3d6ddf5d6ddf5d6ddf4d5ddf2d9def7e2ddf3dcdaf1d7dcf6d5ddf5d5ddf5d5ddf5d5ddf5d4dcf4d4dcf4d4dcf4d4dcf4d4ddf4dcdaf4d6def5d5dcf4d8def6dce2f9e0e7fde3ebff",
    "d5d2e6d5d3e8d5d3ebd5d6efd8ddf7ddd9f0cbcbebcfcfecd8dbf4dadcf5d8ddf9d7dcf7d7dcf4d7ddf4dfd9f3dbdcf4d6ddf3d6ddf5d6ddf5d6ddf4d5ddf3d8dcf5e5dbf1d9d9efd6ddf7d6ddf5d5ddf5d5ddf5d5ddf5d5dcf4d5dcf4d5dcf6d6dcf4d6dbf5dadaefd9ddf6d8dbf4dbdef5dee2f7e1e5f9e2e7fc",
    "d9d6e6dcdae9dddeeddddeefd8daeee7e3f3e3e1efe1daefdedef1ddddeed9daf1d8ddf5d9ddf3d7dcf2d8def3d8dcf3d6ddf3d6ddf3d5ddf3d6ddf3d5def3d7ddf3dadbf2d8dcf3d5ddf5d5ddf5d4ddf5d5ddf5d5ddf5d7dbf5d6dbf2d7dcf2d5dbeedcdfede4e2f0dadbefddddf0e0e1f3dfe1f4dde0f5dbdef5",
    "dedde7e3e3ebe8eaf0eceff3f0f1f6ece4f1ece4f1f3ecf6f1f0faf2f0f6e8e7f1dde0ebdee0eededeefd9dae9dbdcf0d9dbf3d9dbf2dadcf2dbddf3dbddf4dcdbf2dcddf4d9def3d7ddf4dbdef9d7ddf4d8def5d7dcf3dbdcf2dfe1f3e1e3f0eaecf7f4f4f9f6f2fdeeecf3edebf4e5e5f3dcddf0d4d7eeced1ed",
    "e4e4e9ebecedf1f4f1f8fbf6fcfef9f6eef6ebe0edf5ebf3f7f4f7faf8f8fbf9f8f7f5f5f2f0f1edebf2e8e7eee6e4f4e2e0f0e0deeedbdaeedbdaecdddcecdddbecdaddedd9ddecdaddecdbdef0dcdfeee1e5f3e4e7f2f2edf7f7f4f7fcf9fbfdfafafbfaf6fcf6faf9f9f6f9f7fae3e2f0d2d4eac6c9e6babfe3",
    "eaebebf1f2eef7f8f2fdfdf4fffcf4f9f2f5ede0edf4e9eff6f2f4fdf8f6fcf7f3fdf8f6fef9f7fef9f6fcf8f4f8f4fdfffbf4fffdf4fcf7f3f2eef2f0ebf4f0ebf2f1f0f5f0eff4efeef4efeff3f4f4faf8f8fafaf9f9fffafafdf8f1fdf8f2fdf8f4fcf7f5fbf4f6fffdf7dad8e3d2d3e5c3c7e2b1b7dd9fa7d7",
    "f0f1ecf5f5eff9f8f1fcfaf3fdf9f4fbf6f5ebdfedf3e8eff5f2f3fcf7f6fcf7f4fdf8f4fdf8f4fdf8f5fcf7f4fef8f5fcf7f2fbf7f3fdf8f3fffaf3fffbf6faf6fbfef8f9fef8f6fef8f6fef8f6fef8f6fef8f4fef8f1fdf8f2fdf8f3fdf8f3fdf8f3fbf6f5fbf5f5fef9f5f0eef3cccfe3b0b6d9959fd07a88c7",
    "f5f4eef7f6eff9f6f0faf6f1fbf6f2fdf8f4f4ebeff7eff0f8f2f3fcf7f3fcf7f3fdf8f3fdf8f3fdf8f4fdf7f5fdf8f2fdf8f3fdf8f3fdf8f3fcf7f3fdf8f2faf6effdf8f7fcf6f3fbf7f2fdf8f4fdf8f4fdf8f3fdf8f1fdf8f4fdf8f3fdf8f3fdf8f3fbf6f3faf6f2fffbf5d9d9e4bdc1dc9aa4d07382c24a60b4",
    "f8f6eff9f6eff9f5f0f9f4f1faf4f2fdf9f4f7eff0f8f0f1fbf3f3fbf7f3fdf8f4fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fef9f4fdf8f3fdf7f5fcf7f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fcf7f2fbf6f3fbf6f3fffbf5dfe0ebb1b8d9808ec6495fb20e2d9c",
    "f9f7eff9f5f0f9f4f0f9f3f1faf4f2fcf7f3f9f2f1f9f3f1fbf4f3fbf6f2fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf7f3fcf7f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fcf7f2fcf7f3faf5f2fffaf4d1d2e2a3acd36275bb16359e000080",
    "faf6effaf5f0faf4f0faf4f1fbf5f1fcf7f2fbf6f2fbf6f2fcf6f2fcf7f2fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fcf7f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fcf7f2fcf7f3fbf6f1fff9f3e1e1eb95a1ce3a54ab000186000060",
    "fbf6f0fbf5f0fbf5f1fbf6f1fcf7f2fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fcf7f3fffcf5ced0e27182c002259500006a000040",
    "fbf5f0fbf6f1fcf6f1fcf7f2fdf7f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fcf7f3fffcf5aeb5d7334da700007800004d000023",
    "fcf5f1fcf6f1fcf7f2fcf7f2fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fcf7f2fffcf56073b600058400005900003200000b",
    "fcf6f1fcf6f1fcf7f2fdf7f2fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fcf8f3fffaf4f5f1f014349800006700004200001e000000",
    "fcf6f1fcf7f2fdf7f2fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fbf6f2fffef6e3e2e80c2e92000060000039000015000000",
    "fcf6f2fdf7f2fdf7f2fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fef9f3fbf6f2fffff8cecfdc3e57a400006e000040000016000000",
    "fdf7f2fdf7f2fdf7f2fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fbf7f2fffef6d1d1dd6477b2000a8000004f000020000000",
    "fdf7f2fdf7f2fdf7f2fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fcf7f2fffcf5d2d3df7889bc05298f00005f00002e000000",
    "fdf7f2fdf7f2fdf7f2fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fcf8f3fffaf4cfd2e27e8fc21b3d9a00006d00003e00000d",
    "fdf7f2fdf7f2fdf7f2fdf7f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3bec5dc7c8fc42849a100007800004b00001d",
    "fcf6f2fdf7f2fdf7f2fdf7f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fef9f3faf6f3c1cae47d91c82f4fa500067f00005600002d",
    "fcf6f2fcf6f2fcf7f2fdf7f2fdf7f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fef9f3f8f4f3c3cae37d90c63252a400118200005f00003b",
    "fcf5f1fcf6f2fcf6f2fcf7f2fdf7f2fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fcf8f3fff9f4f0eff3b5bdd87387bc3150a0001883000065000048",
    "fbf4f1fbf5f1fcf6f2fcf6f2fcf7f2fcf7f2fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fffaf5c0c3d3949fc36277af2c4b99001d8200006a000052",
    "faf4f0fbf4f1fbf5f1fbf5f2fcf6f2fcf7f2fcf7f2fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fdf8f3fcf7f2fff9f3f5f2f1acb3cb7d8bb55269a427469300218100006e00005c",
    "f9f2f0faf3f0faf4f1fbf4f1fbf5f1fbf6f2fcf6f2fcf7f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf7f2fbf6f1fff9f4eae7e7acb3ca7585b14a629e23438f002581000673000064",
    "f8f1eff8f2eff9f2f0faf3f0faf4f1fbf5f1fbf5f2fcf5f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fcf6f2fbf5f2fff9f4d7d7e2a1aac57183ae49629e264690032b8400117800006c",
    "f6efedf7f0eef7f1eff8f2f0f9f3f0faf4f1faf4f1fbf5f2fbf5f2fbf5f2fbf5f2fbf5f2fbf5f2fbf5f2fbf5f2fbf5f2fbf5f2fbf5f2fbf5f2fbf5f2fbf5f2fbf5f2fbf5f2fbf5f2fbf5f2fbf5f2fbf5f2fbf5f2fbf5f2fbf5f2fbf5f2fcf6f2f8f3f1b1b6c8929dbc7183af4e67a22c4c950c338a001b80000475",
    "f3edecf4eeedf6efeef7f0eff8f1eff9f2f0f9f3f1faf4f2fbf4f2fbf4f2fbf4f2fbf4f2fbf4f2fbf4f2fbf4f2fbf4f2fbf4f2fbf4f2fbf4f2fbf4f2fbf4f2fbf4f2fbf4f2fbf4f2fbf4f2fbf4f2fbf4f2fbf4f2fbf4f2fbf4f2faf4f2fcf5f2f4f0f2c2c6d798a4c37688b5556fa935569d173e93002789001180",
    "f0eaeaf2ebebf3edecf5eeedf6f0eef7f1f0f8f2f0f9f3f1f9f3f2faf3f2faf3f2faf3f2faf3f2faf3f2faf3f2faf3f2faf3f2faf3f2faf3f2faf3f2faf3f2faf3f2faf3f2faf3f2faf3f2faf3f2faf3f2faf3f2faf3f2faf3f2faf3f2faf3f2f5eff1d0d2e2a6b1cf8093bf5f79b34061a8234a9e063496001f8d",
    "ede7e7efe9e9f1eaeaf2ececf4eeedf6efeff7f0f0f8f1f1f9f2f1faf2f2faf2f2faf2f2faf2f2faf2f2faf2f2faf2f2faf2f2faf2f2faf2f2faf2f2faf2f2faf2f2faf2f2faf2f2faf2f2faf2f2faf2f2faf2f2faf2f2faf2f2faf2f2f9f2f2eceaf0d1d5e6aebad98b9ecb6a84bf4c6db53058ac1543a4002f9d",
    "e8e3e4ebe5e6ede7e8f0e9eaf2ebecf4ededf6efeff7f0f0f8f1f1f9f2f1f9f2f1f9f2f1f9f2f1f9f2f1f9f2f1f9f2f1f9f2f1f9f2f1f9f2f1f9f2f1f9f2f1f9f2f1f9f2f1f9f2f1f9f2f1f9f2f1f9f2f1f9f2f1f9f2f1f9f2f1faf2f1f3eef1e2e2eecbd2e9b0bde092a7d67590cc597bc43e67bc2553b60c40af",
    "e3dfe0e6e2e3e9e4e5ece6e8efe9eaf2ebecf4edeef6eeeff8f0f0f9f0f1f9f1f1f9f1f1f9f1f1f9f1f1f9f1f1f9f1f1f9f1f1f9f1f1f9f1f1f9f1f1f9f1f1f9f1f1f9f1f1f9f1f1f9f1f1f9f1f1f9f1f1f9f1f1f9f0f1f9f1f1f8f0f1e5e5f1d6dbefc3ceebaebee696ade07e9ada6588d44e76ce3765c92054c4",
    "dddadce1dddfe5e0e2e8e3e5ece6e8efe8eaf2ebecf5edeef7eef0f8eff1f8f0f1f8f0f1f8f0f1f8f0f1f8f0f1f8f0f1f8f0f1f8f0f1f8f0f1f8f0f1f8f0f1f8f0f1f8f0f1f8f0f1f8f0f1f8f0f1f8f0f1f8f0f1f7f0f1f9f1f1efebf1dddff1ccd5f0bccaeeabbfed99b2ea85a4e87195e55d86e24977df3669dc",
    "d7d5d8dbd9dbe0dcdee4dfe2e8e3e5ece6e8f0e8ebf3ebedf5edeff7eef0f8eff1f8eff1f8eff1f8eff1f8eff1f8eff1f8eff1f8eff1f8eff1f8eff1f8eff1f8eff1f8eff1f8eff1f8eff1f8eff1f8eff1f8eff1f8eff1f7eef1e2e2f1d3d9f1c4d0f2b6c8f3a9bff59bb6f68cacf77da2f76d96f65d8bf64d7ff5",
    "d0d0d3d5d4d6dad7dadfdbdee4dfe2e8e2e5ede6e8f0e8ebf3ebeef5edf0f6eef1f7eef1f7eef1f7eef1f7eef1f7eef1f7eef1f7eef1f7eef1f7eef1f7eef1f7eef1f7eef1f7eef1f7eef1f7eef1f7eef1f7eef1f8eff1f0eaf1dddff1ccd5f2becdf5b2c7faa8c2ff9ebcff93b6ff88aeff7ca6ff709eff6495ff",
    "c8cacdcdced1d3d2d5d9d7dadfdbdee4dfe2e9e2e6ede6e9f1e9ecf4ebeff6edf0f7edf1f7edf1f7edf1f7edf1f7edf1f7edf1f7edf1f7edf1f7edf1f7edf1f7edf1f7edf1f7edf1f7edf1f7edf1f7edf1f7edf1f6ecf1e8e4f0d5daf1c5d1f5baccfcb1c9ffaac6ffa3c3ff9cc0ff94bbff8cb6ff84b1ff7babff",
    "bfc4c6c6c8cbcccdd0d2d2d5d9d6dadfdadee4dfe3eae3e7eee6eaf2e9edf5ebeff6edf0f6ecf0f6ecf0f6ecf0f6ecf0f6ecf0f6ecf0f6ecf0f6ecf0f6ecf0f6ecf0f6ecf0f6ecf0f6ecf0f6edf1f5ebeef8eef1f1e9f0dadbedc9d2f1bfcffbb7ceffb2cdffaecdffaaccffa6cbffa1c9ff9cc7ff97c4ff91c1ff",
    "b6bdc0bdc2c5c4c7cacbccd0d2d1d5d9d6dadfdadfe5dfe4eae3e8efe6ebf3e9eef5ebeff6ecf0f6ecf0f6ecf0f6ecf0f6ecf0f6ecf0f6ecf0f6ecf0f6ecf0f6ecf0f6ecf0f6ecf0f7ecf1f4e9eefcf1f6eee6edd1d1e0c3cae6bdccf6bbd0ffb9d3ffb8d5ffb6d7ffb4d8ffb2d8ffafd8ffadd7ffa9d7ffa6d6ff",
    "adb6b8b4bcbebcc1c4c3c6cacacbd0d2d0d5d9d5dbdfdae0e6dfe5ebe3e9f0e6ecf3e9eef5eaf0f5ebf0f5eaf0f5ebf0f5ebf0f5ebf0f5ebf0f5ebf0f5ebf0f5ebf0f5eaf0f6ebf1f3e9eefaf0f7ece1e692888f9ea4bfaebee9b7ccffbcd5ffbfdbffc0dfffc1e2ffc0e4ffc0e6ffbee7ffbde8ffbbe9ffbaeaff",
    "a3b0b1abb5b7b3babdbac0c4c2c5cacacbd0d1d0d6d9d5dce0dae1e6dee6ece2eaf0e6edf4e8eff5eaf0f5eaf0f5eaf0f5eaf0f5eaf0f5eaf0f5eaf0f5eaf0f5eaf0f6eaf1f4e8eef9eef6efe1e5b4b5c49aabd09db2e4acc4ffbad4ffc3dfffc9e6ffccecffceefffcff2ffcff5ffcef7ffcef9ffcdfbffccfdff",
    "99a9a8a1aeafa9b4b6b1b9bdb9bfc4c1c4cac9cad1d1cfd7d8d4dddfd9e2e6dee7ece2ebf0e5eef4e8eff4e9f0f4e9f0f4e9f0f4e9f0f5e9f0f4e9f0f4e9f0f3e9f0f0e7eef7edf4f4e6ebc1c0ced0eeffc3e5ffbcdbffc0ddffc9e5ffd1eeffd8f5ffdcfaffdefeffdfffffdfffffdfffffdeffffdeffffddffff",
    "8fa1a097a7a79fadaea7b2b6afb8bdb7bec4bfc3cbc7c9d2cfced8d7d3deded9e4e5dde8ebe1ecefe5eff2e7f0f4e8f0f4e8f0f2e8f0f1e7eff2e8f0f2e8f0f7e9f1ffedf4f6e7efb5b7cbe1f6fff1ffffeeffffe6ffffe2ffffe4ffffe7ffffebffffeefffff0fffff1fffff1fffff0ffffefffffeeffffedffff",
    "869a978da09f95a5a69dabaea5b1b6adb6bdb5bcc4bdc2ccc5c7d3cdcdd9d5d2e0dcd7e5e3dceae8e0edede3eff1e6f0f3e7f0fbeaf2ffebf3fbeaf1fdeaf2e6e3ecbfd7e4a8c7dae1dffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffbffff",
    "7c938e8399968b9e9e92a4a699a9aea1afb6a9b4bdb1bac5b9c0cdc2c5d4cacbdbd1d0e2d8d5e7dedaece3deefe2e0f1d4ddeeb0d4e3bfd7e3dbdfebaad1e3b5d3eacdd8f4fff3ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff",
    "728c8579928d809796879c9e8ea1a695a7ae9cacb6a4b2beacb7c6b4bdcebcc3d6c4c8ddcbcde4d0d2ead2d5efced6f2c2d5f4b5d2f5a5cef194c7e7fbe4ffffeefffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff",
    "69857c6f8a85758f8d7b949582999e889fa68fa4ae96a9b79daebfa4b4c8acb9d0b4bfd9bac4e1bfc8e8c0ccefbdcdf5b8cefbb2cdffaecdffc3d3ffffeaffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff",
    "607e7365837b6a8884708d8d7591957b969e809ba686a0af8da5b893aac19aafcaa1b4d3a7b9ddacbee6afc2efb1c5f8b4c8ffbbcdffcdd4fff3e1fffff6ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff",
    "57786a5b7c7260807b64858469898c6d8e9572929e7696a77b9bb081a0ba86a4c48ca9ce93aed89ab3e4a1b8f0abbefcb9c5ffcecfffeeddffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff",
    "4e7160517569557972597d7b5c81845f858d638996668d9f6991a96d95b27199bd779dc87ea2d488a8e195aff0a9b8ffc3c4ffe5d3ffffe6fffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff",
    "456a57486e604a71694d75724f797b527c8454808d5583975787a1598aab5c8db66191c26996d0769ddf8ba7f1a8b3ffcec4fffbd8ffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff",
]


def _haut():
    g = np.array([[[int(z[i + k:i + k + 2], 16) for k in (0, 2, 4)] for i in range(0, len(z), 6)] for z in HAUT], np.float32)
    ny, nx = g.shape[:2]
    ty = np.arange(H) * (ny - 1) / (H - 1)
    tx = np.arange(W) * (nx - 1) / (W - 1)
    iy = np.clip(ty.astype(int), 0, ny - 2)
    ix = np.clip(tx.astype(int), 0, nx - 2)
    fy = (ty - iy)[:, None, None]
    fx = (tx - ix)[None, :, None]
    oben = g[iy][:, ix] * (1 - fx) + g[iy][:, ix + 1] * fx
    unten = g[iy + 1][:, ix] * (1 - fx) + g[iy + 1][:, ix + 1] * fx
    return oben * (1 - fy) + unten * fy


def _pfad(cr, punkte):
    pts = [tuple(map(float, p.split(","))) for p in punkte.split()]
    cr.move_to(*pts[0])
    for p in pts[1:]:
        cr.line_to(*p)
    cr.close_path()


def kopf(name="neutral"):
    """Gibt eine cairo.ImageSurface (ARGB32) zurueck."""
    flaeche = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    puffer = np.ndarray((H, flaeche.get_stride() // 4, 4), np.uint8, flaeche.get_data())
    puffer[:, :W, :3] = np.clip(_haut() + 0.5, 0, 255).astype(np.uint8)[..., ::-1]
    puffer[:, :W, 3] = 255
    flaeche.mark_dirty()
    cr = cairo.Context(flaeche)
    for f1, f2, (x0, y0, x1, y1), punkte in GLANZ:
        _pfad(cr, punkte)
        v = cairo.LinearGradient(x0, y0, x1, y1)
        v.add_color_stop_rgb(0, *(c / 255 for c in f1))
        v.add_color_stop_rgb(1, *(c / 255 for c in f2))
        cr.set_source(v)
        cr.fill()
    if name == "neutral":
        for farbe, punkte in TINTE:
            _pfad(cr, punkte)
            if RAND_BREITE:
                cr.set_source_rgb(*(v / 255 for v in RAND_FARBE))
                cr.set_line_width(2 * RAND_BREITE)
                cr.stroke_preserve()
            cr.set_source_rgb(*(v / 255 for v in farbe))
            cr.fill()
    # alles ausserhalb der Kopfform wegschneiden
    cr.push_group()
    cr.translate(-150, -230)
    cr.move_to(*UMRISS[0][0])
    for _, p1, p2, p3 in UMRISS:
        cr.curve_to(*p1, *p2, *p3)
    cr.close_path()
    cr.set_source_rgba(0, 0, 0, 1)
    cr.fill()
    cr.pop_group_to_source()
    cr.set_operator(cairo.OPERATOR_DEST_IN)
    cr.paint()
    flaeche.flush()
    return flaeche


if __name__ == "__main__":
    import sys
    kopf("neutral").write_to_png(sys.argv[1] if len(sys.argv) > 1 else "kopf_neutral.png")
