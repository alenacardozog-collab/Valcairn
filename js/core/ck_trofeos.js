'use strict';
/* Trofeos de los jefes (29/11, pedido del dueño: "los jefes dejan premios, una pieza coleccionable de algo distintivo, la hoz
   del Nigromante, el colmillo de Kragmor, cosas así; los jefes que dejan los diamantes de la trama ya están hechos").
   - Cada jefe, la primera vez que cae, suelta SU pieza (dibujos de PixelLab, 32×32): salta de donde cayó, brilla en el piso y
     al ratito vuela sola al héroe (no se pierde aunque empiece una escena o un portal). Arriba sale el nombre dorado.
     Los cristales de la trama (el verde del Nigromante, el rojo de Grushak) siguen como estaban: el trofeo va aparte
     (cae a un costado del cristal, no encima).
   - Catorce piezas, en el orden de la historia: la Hoz del Nigromante, la Zarpa de Garra Negra, el Tótem de Grushak, el
     Escudo de Gorvak, el Colmillo de Kragmor, el Cuerno de caza de Ulrak, el Ojo de Orbath, el Collar de Fauces, la Máscara
     de Seravel, el Cuerno de Taurax, el Martillo de Gromm, el Yelmo de Morvane, el Báculo de Malakar y la Corona de Azrath.
   - Se ven en el mapa (M), solapa Inventario: "Trofeos de los jefes · N de 14", cada uno con su dibujo, de quién era y una
     línea; los que faltan, en sombra y sin nombre (no se adelanta quién viene).
   - Partidas viejas: los jefes que ya habían caído (story.flags.boss_*) dan su trofeo al cargar, sin ceremonia.
   Se guarda en story.flags.trofeos. Borrar su línea de index.html lo saca (lo juntado queda guardado). */
/* (30/11, v2, nota 27 de notas_para_corregir (11).json): la obtención tiene su momento: el héroe levanta el trofeo sobre la
   cabeza con rayos de luz y fanfarria, arriba sale el cartel "TROFEO DE JEFE" (dibujo, nombre y frase) y después el trofeo
   baja al inventario con su aviso ("… · al inventario (I)"). Espera a que termine la escena o el diálogo que esté. */
/* (01/12, v3, pedido del dueño: "los ítems que sueltan los enemigos al morir, que sean un poco más pequeños, algunos son más
   grandes incluso que nuestro personaje"): el trofeo en el piso medía 40 px (el héroe, unos 26) y sobre la cabeza 51.
   Ahora 19 px en el piso (×0,6) y 26 sobre la cabeza (×0,82), con el brillo y los rayos a la par. */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const ICONOS = {"hoz_nigromante": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAB4UlEQVR4nO2VTUsCQRjHnx1NWOjlUNmhIMFI1xQWyUAKIagIAqFDhz5E1+rYp+gzeBO6BBUEegkikRLMW0VBeioKlE2deKZW1nXMt9kO5R+G2ZlZ9ve87gD09Z+0taRSHMY98lvwi9IxjSWu2LPi8lBLDKhUK9Q4jGcHkV241E4g81gUieSD9XGmxdkcVFS6vhCg6DnugUES9Cjd04fqdd1+vvwMIcdabR1S5iCVu23gSSLgGNp3Uqo7W7ZH2T4aoc82YuvZ4Tr4jZZgwxxWlB5+LD49HSBSZ1q86Ucx50GPt1YDuqG8d0kvRqw4NhtCimDnUIU978zuw3n5CHz2RbY2dwZKXE6++3va6YD7ggbZu1zt2xiJCRhlhpjrwC4KzjwfGWiAo2wvVfCNfUXBLCLKc4QX3mwN8FYiIjz3T8lQeP2AVDbdFI6tyGtDqSe4orKC44XdLCxAngGkW3jE76Wr6mRbcCxC7AZhUlwedq0ab7VWBjQ7I93kPBqeYbdapwXHk9QRXFHpvHsYkpm8EDiKdJpzkfC2hWHf295oO+eWwIMeryVwqZt/u0gRXq7R21TskI4PSpbCURLPgHDADafpJygWxbRaRxHwupwMjpJl2Uo234BkJs88/+li6etP6RP4xDSySnrqHgAAAABJRU5ErkJggg==", "zarpa_garra": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAD5klEQVR4nNVXa0sUURh+ZxtnXV1TWi+5XdxYK1bFLCMzKIoKpKAbgkEERUFQEPQ1giAi+hBB9AMCoW9BkCXS/YZBZKiVlrdWV3ct3TJXnZ1jNvG+cqbZ2YuzXj70wDBnzpmZ53mvcwZgnmC3pal4JPucOB/kNklSN6+vhFRbOl5qIu4/uSfM9KxlruSOzCzVtcINYabAhrJyOqSUFG1tQT1gj+PykuJSOqOQ9s42uqe9u11YEA/kZufTOStzScT8++YmYJOT4HatBqtkpTDNu4Cpqd8x55Fcj+LVRVBeuimmCMtcBCxaJEJofJTGPO4fP7VqYz1ys/NgrbsoKmzCbMkxwWpWCTA8MQVNSg6s85Rpa+h6xMivH9pc8GdQG/v8vTAmTwiz9gCS78z7A41KATgqaqDuWCFcrhgz/fwKZ4HmCTFZcnwQyRHnN1rgGQDc7FkJGakC1N7Ig8OnW6Db25nwHTxsCCFZy92uNTQOjgQhPycfznomYM+FvXDp2jcIhVU46uyl9RN3fAkFyPI4BH+NCKYEeNwelf1m4Ckspkajx+07taAoYXh4qoQ80dTaAlKKRMIuNspR78L4I3gOCGZcjjHDejaSc2Dmiz2PaFxdUQhX3v0BhSmwI2MQar8oFHOvr5uqRk8+owDu8tzspXSNAniNczH6msesd4620hgrwx/wwfGidBKBPUNmLIpPTGQ573J6wnjNhsO/uBQCQwEotw6Bw1MGt9qayfJY5AhLPMtRMbpNTxiP1AhJlKDOGwaX/JnI9S43JQBx/epNepgxBpnpdpgJ34cHI67xC1nvi92qE4bAkZmlnjl5Dl4/fwGFrjXQ5e2A5c6V0O/vA0mS6B6eE0ZyNskgNBaKWEtkfZQATo7o9fdRJiOevGqYXl+SA868ZQktTxai/kJhjM6Nb16SNTwH8EuGaGp9C1ZrKtU5rhuht57Xu2kBdluaerT6CJEjPrQ303nn1qqICkARmGQZ9oy45GbdHyEA0dndA6PjIY0cEZbHtWbDk0tfHXyO4/twQPOkGViME0iONYsVcKiqGrZUbqP5/oBPCwuu4beddzY9uW16Y2rK+igBA9/8MW96+mK6zXLP4A54356DsH/3AbrG7wQeiOCPIdPkCM0EbDyYOPqOJTMFGh4/oHFbx0eyePuWXVpOdPZ2UYLiZoN7Jl7Hm1GAzJhgt4kR2yVyO2PUC4y4V3+X+gK2Xez508TmYx8lABHLdcM//7kUKwX3e1gp2CN8fi/dk6zVeoiJFrG0MKZGfB3w6qxeINhtaerypctU45y7wK3G2+PPuwC7YQs92x/QWcNh+Lcz86/33+Ev62PWh5YiaikAAAAASUVORK5CYII=", "totem_grushak": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAACZ0lEQVR4nO1WPUsDQRDdnDYiyhaClecPEE38ASr4gY1ECy0EEbQ3gmmsxI/GJqIWlhFs9Q+IH6D2emolqUwtKlpYSeQtN8fcZm/PXBAs8mDZvdt5b2dmd+dOiAYaiIFsb6ug/RXPiRNwu93guZbF0YObKADZ3laZn5utJI2e63Atk03KRKKoy89l8f7xWWVTqxM2PcdEyqT7Yhen6OKyBA1ozUzPGOdTumgmkxaedx+QoxaH3cjIqHq+uDhXHJu9CszX5naOiXBzfRUVkBLLZieE63aJbtdVDWO8s2UiSjMV5eniwqLILS+HvMV8Pp9XYyzc359R47s7T/XP5bIoFApVnP29PVE8LBoz63AH+AQI8Jrvs2lxgMatB7tiraUpxIEGtExrVDlAIE+XcjnlBDJCmJrMhhYnvKyuqL5je0f14IALDa6pw9FfkIfcCewx4Wx8uEqEtoADHH1x0yFtNnkFQ6QPRNzh17e3YA4Rwgn0lAlET5ETvPsH1eMKRi1uzAB3ggRIBNcNGDu9DCKnjJAztN+cl7iYSf8g7XTKUNFBe/RuVcMcen2ec2xrOHFO4H4TcMIJA4NDKgPIBsYmG85NBKlFtbWxHnru6+1RzWaTOAPSv8N6FcMYUeJw0j5jjHe6HYAilOiLKn3vjw6LQRQUIfacR6q/I1vi2hxI2RxAVJtf36GTTGJUFQkowSY70qjpGkq/fhM4mcYox6iKaDa7uG1whAUUvQn48JgqYC0agLES8toeBaQc1wyOHJ8cW21tWo6VGVHF+LtS6Sny76mu3zn5i6vz259Wm02zqAP1/rA28C/wA1p/ss4jzQbwAAAAAElFTkSuQmCC", "escudo_gorvak": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAADoElEQVR4nMVXW0gUURj+Zxk3MkzxzbQyJQoqCIK8UEoEPRhE1ENkEBQ++FAQlZSx+CBLWnbDeghc2gga86EQQx+iC1ppG/lkgRG7bGX5Jl3I8AIb31nP9O/MOeOuFH4wzMyZM/N9//WcMUyfjxYTvkVlJyIzk8n+LDORzrzpmVnjnwrwzxF/+/6Tbly/a48PDkXE2bLaU+bn5eYk0hVieOUAJwY4OXDs+CEqXLOZGk82KN8PBOppPiGmF7kkVpEDIOeeACoryuxr+T48ohNhqDwgyVWk8fgnCoXOK0XX7D7iEsG9oRJh6sg5ukKd4jwS7xfns3tqlQJae8L2NURA7NfxcXE/PTNLaXnAn2Um6urO0aXLjXZ8IQDknLhm6xLSoSoQFt6ACJkn1RVV1NcbdnnBp7I+8vhlSnyHPzyxyUGMo+/1lFYA5nZ3d4h35XeATcXVrlI2uAd47GViQXVZSSF5YcfGauV4a49l5wWwoqBA5A/3giEFOBNPJttA8O8HOMrPdOAdEVucdSIjsS+2CAgAuAiTTz59qoWKi1eJa5k8TlfD/Yjx2N4TKeNF3ddo+7rV1HZ0l7gfjidzJBK7aZPLb3OY/IZPgOtV1sNykOdbLeJ+orZRnIPrt1Fz9BUTPGXnA6ojGEwK8RQAIPbSVdx6afnk5G/Soam0nJp7LGWZIqTcs1oBltVuZ+6zt8m6T16TbbHTeif4exyytLUCWq60pbRVXTydxLdH33hWRSRmUeeDLpf1LgFoFv1DA1SyvIhGJqI2sReZE7qOJ7+dbEhRtYDKijJxwAvofPeePnR9CImGWKuAZyhJXQhAntZqWDm3mDgrAUmJ5hIYfSGyngNjQNP+wynjmI8KQHgBeFfbigeHInYOSBENtx6lVMLVunphJazlB8ac5NwTIIYHYj/GyLMVB1m9YiHJzl4qGsxC8Pz9R7p4ISSM+vwuRis3lLgWJMMpQK5ism5ROnm5OdolWIfm+3doy9qdrnHkFhdg8od40NcbTvB+gNLBGgERgLPny5KT7obVCAcs50sxoFqODd2OaFl+qbg+uO+AEMEXEi84949IPt1ewOUBDkmMBoIEkjWs2yfCWueYTGjEP+NdsT/LTGADgcSRCaTb76nAO6rOek8BUgTOEAJABBfgjDEHPPZrIio7o7GgX7PpmVkDBzIX2zLuSrnd4uTIE8yBxXPkIPb8OTEy+TmFR+QOiPd85/18pAsWQP8Bi/53/AdH3wRuvmsB8gAAAABJRU5ErkJggg==", "colmillo_kragmor": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAB+klEQVR4nGNgGAXDEVw8tuH/sX2b/hOjlolWjtBTYWMgxhFMtLB8+bpjDJevP2Ewt/dkqE/yIiokqA4m9U/4/+DcWjCujnb6T/coMNXiAdMffzAzDBiYREQoMNHDIftPPcQpx8QwwICF1hbI6vsxhIrsZbisyAfi/m9duo+RLg6YP6Pvf6iXBpz/5NFlBhZ2DvpHwfene/HKM9HKYnU1FQZOaWcwe/vO7WD6z88f9HHAsX2b/oNKQRCAOQIXYGKgMXh8cRODjJwuw4UDlxnQEyAIsNDS96D4v3rzFsO3Ly/oHwLfoYlPSEgUrzpGWvgeZvnBo+fBvscV/CDAQq0GCIjWMfcEx7mICDdYHGT5+9cvseZ/khzg7eT+f+u+nRg+gDU4QBaDAMhyEHjz5is47kHg4dVXOH2P1QGgWgvm4mOHzjHsvvOCEeaI6ppsFLWwxAazGBnAEh4+yzEcAGq9vHzxhmHGtn2Mrsa6/5XV5BiU1eT+7zxymEFUkx/czELP19gsP332EJgGxT0hwEhIgYmROrweL8/0YPB0h/gaBkDBjW4xzHJCvgcBgmlAS80ETL999QalWMUHiLWcoAPiIqLBvpeSkQY7AJSiBUXFcaq/cvw2uLwn1nKCDgCB57cvwX0PStEPGV7hVEuKxSQBV2PdgWlajwIGOgAA+H/m3ciKJ1EAAAAASUVORK5CYII=", "cuerno_ulrak": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAABcUlEQVR4nGNgGAWjYBSMAixATIj/Pwgz0AEw4ZIodNcGO4TWHmHCJaGpr8swqyyCYkcQMoMJl8Tp1/fA9Nm9LWQ74tW7j4xpXSvwmsFEjEGUOIIQYMInCQqFszuvgDE50QFSn5poBtZPkgNevfvIOHv+KTjf2F0HjH00BBmSrBRIyiEZMX7w6MQGWAgZANa8E8K+9vIXw733XxlAvpo9/9R/mGOx6QM5EhRqIN/zPPuK03xGYoIQBEAhAgqBLTfeg6MDBK5fvMzQv/MqznQDAjOWbALrxeVQRnwOgDkCRCNbDooOuEVY4hcmD7Ic5HuQI3E5gIWQA0Aa0eMcZKmglCCDkq40imNgcvcuP2XYdfEsmI/PcqIcALIc5nsQgCUoNyljsEUwALMQBEwZlMA0ckIm2wFYcgc4NHjcvzJ8keJmwAZAaWM2NG3g8z0IMBLre3SDCGVFQhaTFQLkWEAIMOKTRPYltSwcBaNgFIwCBjQAAK2tu5Lx27WRAAAAAElFTkSuQmCC", "ojo_orbath": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAEwklEQVR4nNVXbUxbZRR+bkfpOrR0tMCAyZDP8T2dOLMImUxY0BEj0ykYl2H2Y9HpkjkTf2lMSJZgsjlwCWa4GJNJFmOmYY6FCgwmaNBVBmMfsDFACgMKGUTW1RKuOQffS4ttKXR/fJKb837c9z3Pe95zzj0X+D8jKixajomKk/3ZQ+XP4pcKX/FnuX8EosKi5e35eXA4HNxe6T4By3lZmJuUbtm8Famp6Qg1RGJ8Yhibkp/hucAANdq7LkkPnUBkSIQcFhLpMmY9OQC7w87tsdEBZZwsYhkblFZEIOpfc6rVavRbbkvJ8U9w36g38HxmdCZujt7A0JAFSASSE5Jg7vwNekOkCxGxDxF5Oj1b/nvWwXPDkyPSkhbYkfsCrnZ3k6nlzLQMHitK2cXyQt95JGxM4vahxg9Z6nWhytrgkHVKe3p6gq8tO+dZdHZ0ulhJQPJkgTPFNThQ/z7uTY8jNzsPaw1rlXeK39jL8pdfW1hareMs25pb8cA+fyXWexNMoKGxjfu5OVmQAtRsEa8WsIwNSkTiaE8lYmNiYO4cx/agbJhx1UVxk6mB24EajbJ2/3sH8OPZH2C+0gGNWoOKyi94vLysTNl7SQss9oP920ph26BC4c5deHDGClNQMxrrG9E32MPzAuSgwTodtzM2ZaChsQmPBj2C3PxcVFdXLZ9ASkI637V2tYZPfurL+dN8f7aGZc++51zWJFY3sVwfFc+S7r2m5is2u8CyCJQXHkFP+ACKS/ag4thRdF3pxO2+bpx6PgF5b6cBQcH/WWf6tBVv/dSLsPAN3A8NMeBab5dXAip3yim5tOIy9/+anlGUH0wJnldOzDd/wg9hrsXKT15ZDr/jztvF3ksSEMzvDg/DaAxF7bnvsFqj4ZMf/mA3n1zK+QwC8lNxkA5tgX10BrbqPhw+9rJCYnxygjOlN6jcDe7dWMLenZdfgLraOnRfN0OvDeI5OvWc9LXyCGj3xXpVpNMZfCdwvL0KRpURxpmFRVlFWW43kHr7WcoJMcrYO1ufhPguUCjLsw6PxFTuBi2UMm0WNPdfhMYpzlnR5Y89KibYvl24f0q/LmvdEFEtHqCXKASdE4w7LFZMWPOq3qVPFlhqH5WnCcuQBQ31JqVvOn0Rc7dGgOBV7jf63cxyataOE23zbWdMTd71jYAUoGbvJfTeuIndJa8hULuG45swVzvK5hdX4Ky8/fM7LCt67nNCSktNxaW2JiUvOCclRR88xGtsdCLHvshsQ5Zb2LFuFSp35vApI4rDXdYI5bXX78BkC3XxJ1G0+JSICJTj7XY7MyfF5EzU/kNej3fPteDPifsYqRmFPAN+hPKi2g5WTo5bUFjAyin8RNHiDpK3Ckh82+n+hBkJlGRK4xdSsS4QOH5tCnGxqUyclJ+squQ52oPWLy5EfC7JNGoNb0JKBQmSJpvTfdpoTM9fPoL4+vkCydsk+QJdx2MRj+PFpG2oqDvBjiTSK4UZ4c3SPSyPlH2knJpABQmFtafTL0nAuRLWanXKpr6kWzK7uwpo2QScrUGnEddAXu1OuYh3b6deEQFhDfoncAaREvEtKiSqpuEjJKwQom6gopVI+fof8FBxuvwbuajgdb9+Tv3Czwdb/Vb+Dz3VA28YPkYZAAAAAElFTkSuQmCC", "collar_fauces": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAEYklEQVR4nMVXS28bVRT+ZsbPxPE4DydOSHBIDHnYjlOHkAeLAlIRYokQiD8AQkIskLrsFrGADUhUbFiwYs2CVqqaUtHGTemD0IQ0wUmaOg+nbpzYseNHHA861xnjx/hRG6lHGt3x8T3n3PPdc79zh1MLPJ6n8PUYa9U6iZ7ntgCVoK3HvL4F8LwgjbYMwGq0sfda/ahqCawW1BjsHkO/w4l+APoFEQ8370rHJ8dIp0+4Z/HHKRVho06UUicJJI7jWWfyXlNgx7gda4uP/1vUfhD9Y27MLzyghTBdrq2Sv4oIvGoewZ3AX1lo9SoRQ043+np7sH/tFub2FmFrHoKN53H1YAXirThck9NoMBux+vcSQvBnbW2djuzCqkJAhtppnUQsHEKrpRudL5kRn5vHbGSX/R9OPIVR28beY6lQtiDPNlmhm3BhZz2APf8m9Ea2PYrZszioII6pM2yk4JQpBaaAVAcaQc8eEoKYnst7i/Bdu55nS7VRSrhyCLQ19LD3TvMLmF+/Sbq8IpOrX0lH6O0Etpju6ZGvZHHySspCctnwe2F3uovmkdNCx4TMkN3FbEiSJzHoNYYin5UQkF5pdWAj7C2Cr4pjJhFSslBw4guP/66iLV+k4AVpyv4Oxg0WiFpLXqZVnvHsXEKjUdWMXrURE0PnFAmLL1Sk0ydY3XgITPTBpDWgHiH0mI+JPnYiKm6BVW+U3pBa2HtXkwXfHi4hlow8M7sVsuYXplF8ZIriii+I1WQM36eDXN4CtGqd9KXQyv78+iyRa0Y+u8/hx4PbRdVfbXBC813zCL4ySRj8fJjpvzt/g43nk37mk5cNfhYEhHrcuOjZBt7axaeeANOPN75YS/JsK8nWhQZ84zuEZN9D6sCDcz0tLFFCJotAjrACJG6PaNWMwWppMLko0DhlGYPL78XboogfggFc4iL5W1BoJFPstKGDMVs9C6DgfwaX2WlQIiReCToSAyci5ujK/q5FyDbd3cqCR1P7ir54BTuO+J5k2DbKCpAykZ9KQamgT+cxQnK7XNCkNew0ke+qmFB7SpvuM28CUQlHR4eszXpuX1J0kpcRL0hEOsymoYnp7q38VrKWeCUn1DoZBUczCbscTmw/uFk0jy4aShy/vTbLbDKTuLKFzJfLJrR8gzlYmvkVXc7Xi7aDOJ4uLoVb1Dc5jZmrM8w2dO/3ciFQth3TaZD7vdyWqcXS6N1ZwIe6AfjVcdyJhfGysR3/hJ+g3zoI3/oam5/kkxXbsUpJSbBSI3oSeSQvhlUwtVY6ms3jdoz+soWLH5C5AR//FMahewDiXByza/fZpSW34tsNvQgl/JLSrYgrdSmlMRoP5V00ZPYa0bTj+msdEC6I7PfyJ7t4Pyjlte/cjJX8lUUgqjCRHCYyWUl/HD+Gd1PEoOk9PLp8AVd8HViJb5XsGUr+yiJQjQyrDJL19K4yo0mVvHRWEq6ej1OCto2TsBEL1xScpO5PY38qU+m1Sl0I/B/yL7ElG10+L33GAAAAAElFTkSuQmCC", "mascara_seravel": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAEdElEQVR4nMVXfWhbVRQ/7+UtW7KkWFZbaoWiri0rG1r/sqvfq1QQGU636h9TtzkZTkEHBpwQYWAL9Y+i5o9ROqatgs3AD6ZjY5sw2Ee7rdjNsS1t1Ya5DmpLxlIbyRoiv9Ocl/uSlzQJg/3g8u4979zzdc+55z1tqa7T3YS+GIPT7UqWKryQvXq+lw6nkfzYVc7PUpQXslfPp7zbXU0D91dSKUjM3+a9kJEvEkaxgnMJg0KHsYTiczHN7l1RBjhT4du+qYr2np5nmoQSwrY5vHSyvjZrX+jKJeaDIaJ0+2tVFAkm6NNYJGlnnJHLG0H731M0sGq1uT52uJ/yofX5zeZ8R3iGaG0VlSccpSVh//EovfTrtzS81rAon56a5md5RQMPFcKDPU+f6GMZEUci5zHodkSE8PpcjOd1ez+ksR2f0dGauOldRWWFRbE6B8/7sRjvwV4AsiDTDoYdEWfVQ7EkXSO6EYzSW+Gd1Dt0kyhVEZleCy0yHeL5jZkorfhoJ3UN3WTlPbEIyFpRSbiyroFOEtHjo2HqHSIavKeMCgXzppQjWRuplsbHQrmT0KmUFpjkvLa8eC/tP5hm/q6v25yLt2oEhOfV1z+gsGeZIuMfMwekmqRkDRGAsoPF+5y3uYxUpbduRfOGPPNIegJ7zPmZI1+acyhHCde4XbQnOmVNwk9mJqkz8AzXuJqxRw50mHMY8uf4X6xYjYCs8Q4oK/NmKQf83krWIcoBjgBCAesCvkH6/M2HqCY4SQMphua29+jtd/05PYQyidAuXyfNpqoH6O700cXT+03lvk33UZdvkNeJ+LyWlYRsWTC9hvL+wC4KXZmwGADahjfSRvwbnaXvv/bTyIXrlugd+6mDWtfvJjrYxeuu4CRH2uE07O8Bv7eSGRZD7w8T7Nlyr4fXmINmd9kIjzjYU2/NF11dIAkbH37E0gFVTzPx4MoHeOTC5nfSOQCZDatW0/lrU/YGOIwltC8R5btfxZPPvcKRwXsZv507Sm0bd5s8mIOm8mBPXWOLRRbuFOiwNSCORFSu4MsXRjj5hgcP8/r8mUM08cdZHpmCAdDkPXiBscunWAa6pApJQCDrJoSF20bD5Glu5vXE1VFTgQAlh8xX7wfQ5D6Q58Wzw/xE6OH9V9p/HJ1EfKHFZxkg5chGjFxdCNfWl00F6IJoRNINpTxRlkITHgFH0lXO/QDZr3pvOQI1PLAS1qqQS0bw1LoN9MJj8zyebWs3lWfyQilkOd2uLOVZEVAjIT2iI/ANtadqHUNw6Mc+c966Pr0XxyJ82KvKK/qDJD4X05BAKCG50QCEuLqmmgfqfE3TGkvYwftLfS0nn53XFizV9bzDvcyZxPjC35Z8oqUlee7Uz0mvZznTMkfo9xPJpqZHmVdoi8nXCvkzku8Dj9tFG9ct3GzqPaA2rQPHZ7kfjI+F8oa+qM/y+MJRcB+fnZMP1HSXBNDzAan5RUOfglbsv6F8vCAiKuCxGFuMPK3Un9PMX65CPb5jBtAdwt3VTkT/Ax/KSsgqFdqjAAAAAElFTkSuQmCC", "cuerno_taurax": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAC7ElEQVR4nO1XTWsTQRh+d/OxodZGmxaWxiSN1dS2IBpEStVSKqgH8SQUzz0JHkRPIvTgRTyYf+BZhRZvgiAePNQetBQxaIMa2xAJbRUErfloG3neOOum7iSbZKkXH1hmdnZ23mef92Nmif7jH0Np9IWhaLRc2tzgfmo50/D72+G2OzHe319Gu9ffzfe51Wyrtu0TiIVDZb1rH/ffZ1LkcbkpmU4rO0Lg9PGTZc2jGfdOGgdUO7Jrmo8KpQItff7oqPGaBGAc/u5o9/N9qfiDRPA5CbfsQaFYJEhfKOT564X8TkOVpZreHaSBWMQYy31dc1x+KQFIfWQoxn18fSa31LQBfAwu2wRi4VAZUi8kU8ZYSP+jRDOI9OxnIrYIeFxugvxmtFp0oKIsgFU7C4BQswEoDENFKxVU2QsCjw6+4mxoJQVFDFmtodZ72TdKdFefZQVEYWoUtWJIlT2YObfA7XrWRddzI/RiJMe1wWmosgftKyrdHr5PbcFNetA7y2PT8Zw0mq1gZ64qezA+11flhrbdHuo7QxTw7+FUrbc45iD9DoRizREA8s/JwNbRErdPL7/jFi5BTFgRgXHhd3M1tYIiO/EkBldpNKAYCgDuyS+0cS/A/eFE2DiciChHoJrTjveS3/sI5lidoNTtA6j3IufPJw9RNl8xjGAUJIBnE1ljl4QxvbOL3YPW7tdbEjADcl+c12lxIkAdUys8JhQYfxikJ/HXRq0QCHT28BY+0NdbVc5lUKwG4dvvP9fpzc21KrmxaGJshlUYO3aCPN5dTOLqtwt/rfH2w6eqUi7bSRUZM5BA3kNWkDFj7toy3Zi7xP072nQVAbPhWr6vSwAQle9WtBJkU+kIGwegwtYVnQTOzh+m7YDxemdIhepApBmKEIBaYCZgZVgYt/PfoNabAPaa18vBGPRV1wZRskXZFobhc7s/LQrZBIoL2penKoEJoDoOPq4cWgUa/VtSGpkMwCVQxIz5xUXHz4o7hl8n8zC2Jy/Q+AAAAABJRU5ErkJggg==", "martillo_gromm": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAClklEQVR4nO1Wz2sTQRR+M5pUuu02bmp/iNZKVahRERFEwUMvHsUeFMSDF/8AEfyDehBv0kPvnrxZEDQWtEWphza13cbYFJvFRr6Xvu1ku0k6GxMvfjDMm2x2v+99783sEv1jqKQ3uo5TlbhULid+jkpyUzbjVc9fmAzXH/PvEotQScjTRxzq60/X1kMjoQjAVoi2JQ+CHTozMcbr/Mtt2lhbpc11ny7mrvJAaczy/FUBQbDDJILcw14WAUAEINcPK0IlqTuyNgERlx9lOD4+6Fn1hrYll0wlc8xwAtjdrbA4EQg3cG/bDriOUx0+MUJbPyvcfJ67TX6pNyTXOh0K4Kx0mmNp0M+fFmij6Ku2esAvblLld7kWG+RxeP+iyLM4Afca9YQ+DDnqiAbEAIQc86vg7v7DdJoH+kHiVuVQZAEzC5QEBKUfW+QO9IX/gfVSElkLUJJoObSNADiBkUr1UOH7KpOjLJhN66OAUxCFBh70husSUZQQ8hDnmFfnQNME9gSjlLI9dRJy1HJywuW4/Ku2LU3AdtN6IQdM8kQCQP50+hbHImKlsEzrfuFAGRCDWMjjxGpb2x9P5ejkqRRdGvJocbmWDXpCdojsAPN0NMmjJ6OyIcf85M41Xs+8ztd1s1yHGDQak0UyjzuWtY0DsPzN0mLsNdMJsR2nZjNyQNnU/eu3L/RhzaeFpVLDB5q7I9rx1gKye+//+zfHw99m3640PNej9wGt3oaq2UVkI+StMk8K3Yz8+YMpGj99ltedIAeONrLw3vVRjufm5ztGHisAmZ8b62HLB/r39zp1A9mMV302fZs/Km9cGbX6uGy7B7IZj085AWzHvu40lATIVs52EdAN67W5AGk3yQ8AZehG3f+DDPwBbK6OoaAgcQAAAAAASUVORK5CYII=", "yelmo_morvane": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAACsklEQVR4nNVWTWsTQRh+s2wPLZglWVlLCoIU9OKhLaTiRZHmYA9CD4Lg0R/hQfyoWgQ96l/osQV7Ug8F9VLIQpuDB1sIxYpFpUlICo2ShZFnyITJdmZ3dhMpfSBkmHnnnWfej2eW6ISRSbvRc/NMjH/X6qn92Gk25Zwse5LP8/HC5GWa9j+zThBQo9lKTMSilKg0W73xVvEaLXleX1T+K4FGs5VZ+funbw6RQFSSkrB1C3Bkktu31S/0tF4npECQC9sUxifY/s8f5unx3Dx78/I1i7PBD/UQd2v4ShQZr+s4bh2Or8zOxZLAus6fpdv07MGSMp+Ym5q5ztcFLl4qUtYp8FCrDoftiK3OtqUjsLFZoUf3F/tIwFmptEC3SjeO2btnz9HYWO6YPQ6HL1EjxkVY9stU3f3GSWxsVti79ys0f/M2XZ2Z0m3hJLrgRGG7vLrGJ3QRsFWTqP5OEPCbwMFudYvPRx0uk2g19wmED+oN+r73ldrtQ61IWTpH2HB01OBjhA+3N8WFyeneOOi0IxXSjnKE3m23D5nu9o9fPOT/rnteDj/VDn7xf7+8HivPVuRVurmTK14+HPPoAIQ8DJDS5V1GJmoRbYX8qSBIiSLb2faV5OMeKTuKAPKnuj3w/NUi7xAARYpIqKAiZhyBnJNlxdk5nksZMikRAeS9VtvrsxsdPRPZAUYQ74KQUyG7YSkO/8T80J7jeakNdaomF6AprDgDcRiERVcPMlAL4VQMREAVCV176QpxKARGuodCkKDzg4Q9FYGOlHeVKspKOHQCy6trid4CpAKPkAnsOAP08M62zxwna0wAmmDa/7aJQzjyy+u8p1UfIzJw87gXMDEBmQRUUZUOWQmTKJ9taig7/vjpA5NJoAPwIg4kuUkBmb17515PeukkUBifYKov4VOFf3u7ZJooZ5auAAAAAElFTkSuQmCC", "baculo_malakar": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAB+0lEQVR4nNVXMUjDQBS9hAx2PMzkJgpxEnfBDu5OFQS3UMShLg4VBJHiIHZwqW6lW0FQkIoIRTvoKBRKwSFuIji1duxkT37ipb+XVBpz1+KDI+nl595///79nxIyYWiyFzQpZaPYtTodl9tQQWxNL4banO6VyO6JTZx2058zZBHXq02Syx/58ze1ywE7cOrhtUKsJYs4tb4DelwH+OJAPje74BLD2OleuONx88O9YtXSYVLK7NQWgyuM1nGP9b688ZLpstxU1R3YTmoEMECtiFR6xb93Gs7AM4NIgrjwZ75/f1V8GvqeThTgPHcfIMdRkF4HTErZ2uq6n/niNgB5sjzjH09ISGl1wKSU8YWxE1ixG4UE8Y6gqhxI2xlSLJ25KgvtDVIoo4cJzzmAeBwNGeSgDMgPswdeMWoEbUA52AF4+KU5wAHkOMSiWot4DmAYMhsPJ8fEXC3YivsP0GJlvr5PHHobWmZxmPE7YfORwUsqlNzl+aRfgqOvRKIXIkyUrW/76v+qTItKDsdJTDQpYR2FHML99vweO+wY2r9QbqNeL1M9QB9FOXzpiI1Elnr9N3JOenddiZ3tw2CEEePfeN9V7LkmkvOuxclVKQ9sgYnIobWG1W2lDgT6+k/rBKg8bro4AeSAcUVAE5MP/61Svf8DDmAnOMZS6SaNb7itIfOif1x+AAAAAElFTkSuQmCC", "corona_azrath": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAABrklEQVR4nO1WsUoEMRDNjge29p6VIDaHpZWFnY3+gR+gvX6BlX6AWPsHd811FoJwpdiIYHVub2shJ2+5WcaQSSbZFSzuwUEus/Pey0ySXedWyMRw62BREusFQ4NArgnqU7zUhIkw14D1ebKQbe7sulwgx2JiYBGv317dx/yxsoovn2Xji1gupcS7IlUJSolj9aXg3JgJ0pJP9o/bcU75QzmSy7wHxrOJ6wOowjgSp7/qPYO5tDaQloiydek/AxyxFlCsBX2dglg7KTQpV269UFKt1KpJoUlOjJWORVLmmEOrJkV372zSEpS8jJALjtheqjSCkGN5JfuG5Hwq13QP1OIW4yosz3MrLG9LNuSLp04SaQFJzrsYY3mu8T80x4blIrIN1IKYTfhEL9tfzU9uVj52UjxWBdICIAbmd9NmzCRsbPr97DYuH5q586crd3Z68esZ5CBXcmUZOFrba4g+rw/VZBkLXTaIgwNcGgZagFc6UsoHUlSBxz5G7+umFlRaQB4z2Xv0+/b+JpiDNshKSGHtlV6p1hQzIVO+WEo024Dlq6nko6Uzcj/XV/iX+AGorATnMKT/ygAAAABJRU5ErkJggg=="};
  const LISTA = [
    ['necromancer', 'hoz_nigromante', 'Hoz del Nigromante', 'El Nigromante', 'Fría como la niebla de Brumavieja.'],
    ['werebear_jefe', 'zarpa_garra', 'Zarpa de Garra Negra', 'Garra Negra, jefe de la manada', 'Todavía huele a cueva y a furia.'],
    ['orc_warlord', 'totem_grushak', 'Tótem de Grushak', 'Grushak, Caudillo de los clanes', 'El que unió a los clanes lo llevaba al cuello.'],
    ['orc_campeon', 'escudo_gorvak', 'Escudo de Gorvak', 'Gorvak, Campeón del Coliseo', 'Cada abolladura, una pelea ganada. Menos la última.'],
    ['bestia_kragmor', 'colmillo_kragmor', 'Colmillo de Kragmor', 'Kragmor, la Bestia de las Fosas', 'Del largo de un antebrazo.'],
    ['cazador_ulrak', 'cuerno_ulrak', 'Cuerno de caza de Ulrak', 'Ulrak y Colmillo, cazadores de huargos', 'Con él llamaba a Colmillo. Ya no contesta nadie.'],
    ['demonio_j_ojo', 'ojo_orbath', 'Ojo de Orbath', 'Orbath, el Ojo del Portal', 'Se apagó, pero a veces parpadea.'],
    ['demonio_j_sabueso', 'collar_fauces', 'Collar de Fauces', 'Fauces, el Sabueso Mayor', 'Las brasas entre las púas no se enfrían.'],
    ['demonio_j_segadora', 'mascara_seravel', 'Máscara de Seravel', 'Seravel, la Segadora', 'Detrás no había cara.'],
    ['demonio_j_minotauro', 'cuerno_taurax', 'Cuerno de Taurax', 'Taurax, el Minotauro de Brasa', 'Quema si se lo agarra de la punta.'],
    ['demonio_j_martillo', 'martillo_gromm', 'Martillo de Gromm', 'Gromm, el Martillo del Abismo', 'Pesa el doble de lo que parece.'],
    ['demonio_j_caballero', 'yelmo_morvane', 'Yelmo de Morvane', 'Morvane, el Caballero Negro', 'Por la rendija no se ve nada. Nunca se vio.'],
    ['brujo_sello', 'baculo_malakar', 'Báculo de Malakar', 'Malakar, el Brujo del Sello', 'El cristal todavía murmura.'],
    ['demonio_sello', 'corona_azrath', 'Corona de Azrath', 'Azrath, el Rey Demonio', 'Un rey sin reino. Una corona sin cabeza.']
  ].map(([tipo, id, n, de, l]) => ({ tipo, id, n, de, l }));
  const DE_TIPO = {}; LISTA.forEach(t => { DE_TIPO[t.tipo] = t; });
  const campana = S => !!(S && S._gameMode === 'campaign' && S.story);
  const tengo = s => ((s.flags = s.flags || {}).trofeos = s.flags.trofeos || {});
  const son = (k, v, o) => { try { return typeof sfx !== 'undefined' && sfx.fx(k, v, o); } catch (e) { return false; } };
  const nota = t => { try { window.CK_SIN_CARTELES_API && CK_SIN_CARTELES_API.nota(t); } catch (e) {} };

  // los dibujos, listos como imágenes para el juego y para la ventana del inventario
  const IMG = {};
  Object.keys(ICONOS).forEach(k => { const im = new Image(); im.src = ICONOS[k]; IMG[k] = im; });
  const textura = (S, id) => {
    const k = 'cktr_' + id;
    if (S.textures.exists(k)) return k;
    const im = IMG[id];
    if (!im || !im.complete || !im.naturalWidth) return null;
    S.textures.addImage(k, im);
    return k;
  };

  // ------------------------------------------------------------------ al caer el jefe
  const lucir = (S, t, x, y) => {
    const k = textura(S, t.id);
    if (!k || !S.add) return;
    const halo = S.add.ellipse(x, y + 2, 26, 9, 0xffd36a, 0.35).setDepth(y - 1).setBlendMode(Phaser.BlendModes.ADD);
    const luz = S.add.circle(x, y - 10, 13, 0xffe7a0, 0.22).setDepth(y).setBlendMode(Phaser.BlendModes.ADD);
    const pz = S.add.image(x, y - 24, k).setScale(0.6).setDepth(y + 1);   // (v3) 19 px
    S.tweens.add({ targets: pz, y: y - 50, duration: 260, ease: 'Quad.easeOut', yoyo: false, onComplete: () => {
      if (!pz.active) return;
      S.tweens.add({ targets: pz, y: y - 9, duration: 420, ease: 'Bounce.easeOut' });
    } });
    S.tweens.add({ targets: [halo, luz], alpha: { from: 0.15, to: 0.55 }, duration: 520, yoyo: true, repeat: 3 });
    const chispas = S.time.addEvent({ delay: 160, repeat: 12, callback: () => {
      if (!pz.active) return;
      const d = S.add.star(pz.x + Phaser.Math.Between(-14, 14), pz.y + Phaser.Math.Between(-12, 8), 4, 1, 3, 0xfff3c4).setDepth(y + 2).setBlendMode(Phaser.BlendModes.ADD);
      S.tweens.add({ targets: d, y: d.y - 14, alpha: 0, angle: 90, duration: 600, onComplete: () => d.destroy() });
    } });
    // vuela sola al héroe
    S.time.delayedCall(1700, () => {
      try { chispas.remove(); } catch (e) {}
      const p = S.player;
      [halo, luz].forEach(o => o.active && S.tweens.add({ targets: o, alpha: 0, duration: 260, onComplete: () => o.destroy() }));
      if (!pz.active) return;
      if (!p || !p.active) { pz.destroy(); return; }
      S.tweens.add({ targets: pz, x: p.x, y: p.y - 22, scale: 0.5, alpha: 0.2, duration: 380, ease: 'Quad.easeIn', onComplete: () => { pz.destroy(); ceremonia(S, t); } });
    });
  };
  // (30/11, v2, nota 27 de notas_para_corregir (11).json: "los trofeos que gane derrotando jefes dales un tiempo y animación como
  // de obtención, y que aparecen en nuestro inventario"): el héroe levanta el trofeo sobre la cabeza con rayos de luz y su
  // fanfarria, arriba sale el cartel "TROFEO DE JEFE" con el dibujo, el nombre y su frase; después el trofeo baja y va al
  // inventario ("Trofeo: … · en el inventario (I)"). Si en ese momento hay una escena o un diálogo, espera a que termine.
  const cssCartel = () => {
    if (document.getElementById('cktr-css')) return;
    const x = document.createElement('style'); x.id = 'cktr-css';
    x.textContent = `#cktr-cartel{position:absolute;left:50%;top:13%;transform:translate(-50%,-30px);opacity:0;z-index:9200;display:flex;align-items:center;gap:16px;padding:12px 26px 12px 14px;
  background:linear-gradient(90deg,rgba(14,9,6,.0),rgba(14,9,6,.92) 12%,rgba(14,9,6,.92) 88%,rgba(14,9,6,0));border-top:2px solid #e2b04a;border-bottom:2px solid #e2b04a;
  transition:opacity .35s,transform .45s cubic-bezier(.2,1.3,.4,1);pointer-events:none;font-family:var(--ck2-f,'CK Grenze',Grenze,Georgia,serif);color:#f6ecd8;text-shadow:0 2px 0 #000;white-space:nowrap}
#cktr-cartel.on{opacity:1;transform:translate(-50%,0)}
#cktr-cartel img{width:56px;height:56px;image-rendering:pixelated;filter:drop-shadow(0 0 8px rgba(255,210,100,.7))}
#cktr-cartel small{display:block;font-size:13px;letter-spacing:.3em;color:#e2b04a;font-weight:700}
#cktr-cartel b{display:block;font-size:26px;color:#ffe9a8;letter-spacing:.03em}
#cktr-cartel i{display:block;font-size:14px;color:#cdb68d}`;
    document.head.append(x);
  };
  const ceremonia = (S, t, n) => {
    n = n || 0;
    if (!S || !S.add || !S.player || !S.player.active) return;
    if ((S._ckEscena || S.dialogOpen || S._overlay || S._doorTransition || S.isDead) && n < 120) { S.time.delayedCall(250, () => ceremonia(S, t, n + 1)); return; }
    const k = textura(S, t.id); if (!k) return;
    const C = window.CK_CABEZA ? window.CK_CABEZA(S) : { x: S.player.x, y: S.player.y - 40 };
    const y0 = C.y - 14;   // (v3) el trofeo es más chico: más cerca de la cabeza
    const rayos = S.add.graphics().setDepth(29400).setBlendMode(Phaser.BlendModes.ADD).setPosition(C.x, y0);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; rayos.fillStyle(0xffe08a, i % 2 ? 0.22 : 0.4).fillTriangle(0, 0, Math.cos(a - 0.09) * 46, Math.sin(a - 0.09) * 46, Math.cos(a + 0.09) * 46, Math.sin(a + 0.09) * 46); }
    rayos.setScale(0.14);
    const pz = S.add.image(C.x, y0, k).setDepth(29410).setScale(0.3);
    S.tweens.add({ targets: rayos, scale: 0.7, duration: 420, ease: 'Back.easeOut' });
    S.tweens.add({ targets: rayos, angle: 360, duration: 6000, repeat: -1 });
    S.tweens.add({ targets: pz, scale: 0.82, duration: 420, ease: 'Back.easeOut' });   // (v3) 26 px, el alto del héroe
    son('ck_fanfarria', 0.55) || son('quest_done', 0.7, { rate: 0.9 });
    son('chest_open', 0.4, { rate: 1.3 });
    const chispas = S.time.addEvent({ delay: 120, repeat: 18, callback: () => {
      if (!pz.active) return;
      const d = S.add.star(pz.x + Phaser.Math.Between(-20, 20), pz.y + Phaser.Math.Between(-18, 14), 4, 1, 3, 0xfff3c4).setDepth(29420).setBlendMode(Phaser.BlendModes.ADD);
      S.tweens.add({ targets: d, y: d.y - 16, alpha: 0, angle: 90, duration: 650, onComplete: () => d.destroy() });
    } });
    // el héroe y lo que lleva lo siguen
    const sigue = () => { if (!pz.active || !S.player) return; const c = window.CK_CABEZA ? window.CK_CABEZA(S) : { x: S.player.x, y: S.player.y - 40 }; pz.setPosition(c.x, c.y - 14); rayos.setPosition(c.x, c.y - 22); };
    S.events.on('postupdate', sigue);
    // el cartel
    cssCartel();
    const host = document.fullscreenElement || document.getElementById('game-wrapper') || document.body;
    const el = document.createElement('div'); el.id = 'cktr-cartel';
    el.innerHTML = `<img src="${ICONOS[t.id] || ''}" alt=""><div><small>TROFEO DE JEFE</small><b></b><i></i></div>`;
    el.querySelector('b').textContent = t.n; el.querySelector('i').textContent = t.l;
    const viejo = document.getElementById('cktr-cartel'); if (viejo) viejo.remove();
    host.appendChild(el); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
    S.time.delayedCall(2700, () => {
      el.classList.remove('on'); setTimeout(() => el.remove(), 600);
      try { chispas.remove(); } catch (e) {}
      S.tweens.add({ targets: rayos, alpha: 0, scale: 0.28, duration: 300, onComplete: () => rayos.destroy() });
      S.tweens.add({ targets: pz, scale: 0.25, alpha: 0, y: pz.y + 18, duration: 420, ease: 'Quad.easeIn', onComplete: () => {
        S.events.off('postupdate', sigue); pz.destroy();
        son('coin', 0.4, { rate: 0.8 });
        try { const TX = window.CK_TEXTOS; if (TX && TX.avisar) TX.avisar({ k: 'trofeo:' + t.id, n: 1, txt: () => 'Trofeo: ' + t.n + ' · al inventario (I)' }); } catch (e) {}
      } });
    });
  };
  const ganar = (S, t, enemy, callado) => {
    const s = S.story, T = tengo(s);
    if (T[t.id]) return false;
    T[t.id] = Date.now();
    if (S.saveStory) S.saveStory();
    if (callado) return true;
    // los jefes que además sueltan un cristal de la trama (el Nigromante, Grushak): el trofeo cae a un costado, no encima
    const corre = /^(necromancer|orc_warlord)$/.test(t.tipo) ? -40 : 0;
    const x = (enemy && enemy.body ? enemy.body.center.x : enemy ? enemy.x : S.player.x) + corre;
    const y = enemy && enemy.body ? enemy.body.bottom : enemy ? enemy.y + 12 : S.player.y;
    S.time.delayedCall(650, () => {
      try { lucir(S, t, x, y); } catch (e) {}
      son('chest_open', 0.6) || son('quest_done', 0.55);
    });
    S.time.delayedCall(2150, () => {
      const f = s.flags;
      if (!f.trofeo_aviso) { f.trofeo_aviso = true; S.time.delayedCall(5200, () => nota('Trofeo de jefe: ' + t.n + '. Los ves en el inventario (I).')); }
    });
    return true;
  };
  const ed0 = P.onEnemyDefeated;
  P.onEnemyDefeated = function (enemy, def) {
    const r = ed0 ? ed0.apply(this, arguments) : undefined;
    try {
      const t = enemy && DE_TIPO[enemy.type];
      if (t && campana(this) && !enemy._ckRiña) ganar(this, t, enemy);
    } catch (e) {}
    return r;
  };
  // las partidas que ya habían vencido a algún jefe: su trofeo, sin ceremonia
  const u0 = P.update;
  P.update = function () {
    const r = u0.apply(this, arguments);
    try {
      if (campana(this) && !this._ckTrofRev) {
        this._ckTrofRev = true;
        const f = this.story.flags || {};
        let n = 0;
        LISTA.forEach(t => { if (f['boss_' + t.tipo] && ganar(this, t, null, true)) n++; });
      }
    } catch (e) {}
    return r;
  };
  const sc0 = P.startCampaign;
  if (sc0) P.startCampaign = function () { this._ckTrofRev = false; return sc0.apply(this, arguments); };

  // ------------------------------------------------------------------ en el mapa (M), solapa Inventario
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const SOMBRA = 'filter:brightness(0) opacity(.28)';
  const seccion = S => {
    const T = tengo(S.story), n = LISTA.filter(t => T[t.id]).length;
    return `<div class="ckd-trofeos"><h4>Trofeos de los jefes <small style="font-size:14px;color:#8a6a4a;font-weight:600">${n} de ${LISTA.length}</small></h4>` +
      '<div class="ckd-grilla">' + LISTA.map(t => T[t.id]
        ? `<div class="ckd-cosa" title="${esc(t.l)}"><div class="ic"><img src="${ICONOS[t.id]}" alt=""></div><div class="tx"><strong>${esc(t.n)}</strong><em>${esc(t.de)}<br>${esc(t.l)}</em></div></div>`
        : `<div class="ckd-cosa cero"><div class="ic"><img src="${ICONOS[t.id]}" alt="" style="${SOMBRA}"></div><div class="tx"><strong>???</strong><em>El trofeo de un jefe que todavía no venciste</em></div></div>`).join('') +
      '</div></div>';
  };
  const poner = () => {
    const inv = document.querySelector('#ck-mapa .ckd-inv');
    const S = window.activeGameScene;
    if (!inv || !campana(S) || inv.querySelector('.ckd-trofeos') || !inv.childElementCount) return;
    const h = document.createElement('div'); h.innerHTML = seccion(S);
    const el = h.firstChild, notas = [...inv.querySelectorAll('h4')].find(x => /^Notas y libros/.test(x.textContent));
    if (notas) inv.insertBefore(el, notas); else inv.appendChild(el);
  };
  try { new MutationObserver(() => poner()).observe(document.body, { childList: true, subtree: true }); } catch (e) {}

  window.CK_TROFEOS = { LISTA, ICONOS, tengo: S => Object.assign({}, tengo(S.story)), dar: (S, tipo) => DE_TIPO[tipo] && ganar(S, DE_TIPO[tipo], S.player) };
})();
